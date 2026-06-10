import { useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SIGNALING_URL = import.meta.env.VITE_SIGNALING_URL || 'http://localhost:3001';
const CHUNK_SIZE = 64 * 1024; // 64KB — sweet spot for WebRTC data channels
const BUFFER_THRESHOLD = 5 * 1024 * 1024; // 5MB — pause sending if buffered more than this

// Google's public STUN server — helps peers discover their public IP
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export function useWebRTC() {
  // ── State (drives UI) ──────────────────────────────────────
  const [status, setStatus]       = useState('idle');
  // idle | waiting | connected | transferring | done | error | disconnected
  const [progress, setProgress]   = useState(0);
  const [speedKBs, setSpeedKBs]   = useState(0);
  const [roomId, setRoomId]       = useState(null);
  const [fileName, setFileName]   = useState(null);
  const [errorMsg, setErrorMsg]   = useState(null);

  // ── Refs (don't need to trigger re-renders) ────────────────
  const socketRef   = useRef(null);
  const pcRef       = useRef(null);  // RTCPeerConnection
  const dcRef       = useRef(null);  // RTCDataChannel
  const fileRef     = useRef(null);  // File object (sender)
  const chunksRef   = useRef([]);    // Incoming ArrayBuffers (receiver)
  const metaRef     = useRef(null);  // { name, size, type }
  const bytesRxRef  = useRef(0);     // Bytes received so far
  const startTimeRef = useRef(null); // Transfer start timestamp
  const currentRoomRef = useRef(null); // Track roomId in callbacks

  // ── Helpers ────────────────────────────────────────────────

  function setError(msg) {
    setErrorMsg(msg);
    setStatus('error');
    console.error('[WebRTC error]', msg);
  }

  // Sleep utility for backpressure
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ── Socket setup ───────────────────────────────────────────
  function initSocket() {
    if (socketRef.current) return socketRef.current; // reuse if exists

    const socket = io(SIGNALING_URL, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => console.log('[socket] Connected:', socket.id));
    socket.on('disconnect', () => console.log('[socket] Disconnected'));

    socket.on('room-error', (msg) => setError(`Room error: ${msg}`));

    socket.on('peer-disconnected', () => {
      setStatus('disconnected');
      setErrorMsg('Peer disconnected');
      cleanup();
    });

    // ── Signal handler: runs for BOTH sender and receiver ──
    socket.on('signal', async (data) => {
      const pc = pcRef.current;
      if (!pc) return;

      try {
        if (data.type === 'offer') {
          // We're the receiver — respond with an answer
          await pc.setRemoteDescription(new RTCSessionDescription(data));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('signal', { roomId: currentRoomRef.current, data: answer });

        } else if (data.type === 'answer') {
          // We're the sender — remote confirmed
          await pc.setRemoteDescription(new RTCSessionDescription(data));

        } else if (data.candidate) {
          // ICE candidate from the other peer
          await pc.addIceCandidate(new RTCIceCandidate(data));
        }
      } catch (err) {
        setError(`Signal handling failed: ${err.message}`);
      }
    });

    return socket;
  }

  // ── RTCPeerConnection factory ──────────────────────────────
  function createPeerConnection() {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;

    // Relay ICE candidates through signaling server
    pc.onicecandidate = ({ candidate }) => {
      if (candidate && socketRef.current) {
        socketRef.current.emit('signal', {
          roomId: currentRoomRef.current,
          data: candidate,
        });
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('[ICE state]', pc.iceConnectionState);
      if (pc.iceConnectionState === 'failed') {
        setError('ICE connection failed — peers may be behind incompatible NATs');
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('[PC state]', pc.connectionState);
    };

    return pc;
  }

  // ── DATA CHANNEL: Sender side ──────────────────────────────
  function setupSenderChannel(dc) {
    dc.onopen = () => {
      console.log('[dc] Data channel open — starting transfer');
      setStatus('connected');
      sendFile();
    };
    dc.onerror = (e) => setError(`Data channel error: ${e.message}`);
    dc.onclose = () => console.log('[dc] Data channel closed');
  }

  // ── DATA CHANNEL: Receiver side ───────────────────────────
  function setupReceiverChannel(dc) {
    dc.binaryType = 'arraybuffer';

    dc.onmessage = ({ data }) => {
      if (typeof data === 'string') {
        const msg = JSON.parse(data);

        if (msg.type === 'meta') {
          // First message — file metadata
          metaRef.current = msg.meta;
          chunksRef.current = [];
          bytesRxRef.current = 0;
          startTimeRef.current = Date.now();
          setFileName(msg.meta.name);
          setStatus('transferring');
          console.log('[rx] Receiving:', msg.meta.name, msg.meta.size, 'bytes');

        } else if (msg.type === 'done') {
          // All chunks received — assemble and download
          assembleAndDownload();
        }
      } else {
        // Binary chunk
        chunksRef.current.push(data);
        bytesRxRef.current += data.byteLength;

        const elapsed = (Date.now() - startTimeRef.current) / 1000 || 0.001;
        const pct = Math.round((bytesRxRef.current / metaRef.current.size) * 100);
        const kbs = Math.round(bytesRxRef.current / elapsed / 1024);

        setProgress(pct);
        setSpeedKBs(kbs);
      }
    };

    dc.onerror = (e) => setError(`Data channel error: ${e.message}`);
  }

  // ── SEND FILE ──────────────────────────────────────────────
  async function sendFile() {
    const file = fileRef.current;
    const dc = dcRef.current;
    if (!file || !dc) return;

    setStatus('transferring');
    startTimeRef.current = Date.now();

    // 1. Send metadata first
    dc.send(JSON.stringify({
      type: 'meta',
      meta: { name: file.name, size: file.size, type: file.type },
    }));

    // 2. Slice and send chunks
    let offset = 0;
    while (offset < file.size) {
      const slice = file.slice(offset, offset + CHUNK_SIZE);
      const buffer = await slice.arrayBuffer();

      // Backpressure: if WebRTC buffer is full, wait
      while (dc.bufferedAmount > BUFFER_THRESHOLD) {
        await sleep(50);
      }

      dc.send(buffer);
      offset += buffer.byteLength;

      const elapsed = (Date.now() - startTimeRef.current) / 1000 || 0.001;
      setProgress(Math.round((offset / file.size) * 100));
      setSpeedKBs(Math.round(offset / elapsed / 1024));
    }

    // 3. Signal completion
    dc.send(JSON.stringify({ type: 'done' }));
    setStatus('done');
    console.log('[tx] Transfer complete');
  }

  // ── ASSEMBLE FILE ──────────────────────────────────────────
  function assembleAndDownload() {
    const { name, type } = metaRef.current;
    const blob = new Blob(chunksRef.current, { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus('done');
    console.log('[rx] File downloaded:', name);
  }

  // ── CLEANUP ────────────────────────────────────────────────
  function cleanup() {
    dcRef.current?.close();
    pcRef.current?.close();
    dcRef.current = null;
    pcRef.current = null;
  }

  // ── PUBLIC: Create room (Sender) ───────────────────────────
  const createRoom = useCallback((file) => {
    fileRef.current = file;
    setFileName(file.name);

    const socket = initSocket();
    socket.emit('create-room');

    socket.once('room-created', async (id) => {
      setRoomId(id);
      currentRoomRef.current = id;
      setStatus('waiting');
      console.log('[room] Created:', id);

      const pc = createPeerConnection();

      // Create data channel (sender always creates it)
      const dc = pc.createDataChannel('file-transfer', {
        ordered: true, // guarantee chunk order
      });
      dcRef.current = dc;
      setupSenderChannel(dc);

      // Wait for receiver to join, then create offer
      socket.once('peer-joined', async () => {
        console.log('[room] Peer joined — creating offer');
        setStatus('connected');
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('signal', { roomId: id, data: offer });
        } catch (err) {
          setError(`Failed to create offer: ${err.message}`);
        }
      });
    });
  }, []);

  // ── PUBLIC: Join room (Receiver) ───────────────────────────
  const joinRoom = useCallback((id) => {
    currentRoomRef.current = id;
    setRoomId(id);

    const socket = initSocket();
    const pc = createPeerConnection();

    // Receiver: wait for data channel to be opened by sender
    pc.ondatachannel = ({ channel }) => {
      channel.binaryType = 'arraybuffer';
      dcRef.current = channel;
      setupReceiverChannel(channel);
      setStatus('connected');
    };

    socket.emit('join-room', id);
    socket.once('room-joined', () => {
      console.log('[room] Joined:', id);
      setStatus('waiting');
    });
  }, []);

  return {
    status, progress, speedKBs, roomId, fileName, errorMsg,
    createRoom, joinRoom,
  };
}