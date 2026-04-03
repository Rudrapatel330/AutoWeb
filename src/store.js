import { create } from 'zustand';

export const useStore = create((set) => ({
  objects: [],
  selectedId: null,
  transformMode: 'translate',
  viewMode: '3d', // '3d' or 'preview'
  rightSidebarMode: 'properties', // 'properties', 'css', or 'visuals'
  visuals: { 
    bloom: true, 
    intensity: 1.0, 
    threshold: 0.9, 
    radius: 0.4,
    chromaticAberration: false,
    particles: false,
    particleDensity: 5000,
    particleSpeed: 1.0,
    backgroundColor: '#ffffff'
  },
  showExportModal: false,
  exportCode: '',
  currentTime: 0,
  isPlaying: false,
  autoKeyframe: false,
  draggingId: null,

  // History for Undo/Redo
  past: [],
  future: [],

  // Separate keyframe channels: position, rotation, scale
  // { elementId: { position: [], rotation: [], scale: [] } }
  keyframes: {},

  // Helper to save current state for undo
  pushToHistory: () => set((state) => {
    const snapshot = {
      objects: JSON.parse(JSON.stringify(state.objects)),
      keyframes: JSON.parse(JSON.stringify(state.keyframes)),
      visuals: JSON.parse(JSON.stringify(state.visuals)),
    };
    return {
      past: [...state.past.slice(-50), snapshot], // Limit to 50 steps
      future: []
    };
  }),

  undo: () => set((state) => {
    if (state.past.length === 0) return {};
    const previous = state.past[state.past.length - 1];
    const newPast = state.past.slice(0, state.past.length - 1);
    const current = {
      objects: JSON.parse(JSON.stringify(state.objects)),
      keyframes: JSON.parse(JSON.stringify(state.keyframes)),
      visuals: JSON.parse(JSON.stringify(state.visuals)),
    };
    return {
      objects: previous.objects,
      keyframes: previous.keyframes,
      visuals: previous.visuals,
      past: newPast,
      future: [current, ...state.future]
    };
  }),

  redo: () => set((state) => {
    if (state.future.length === 0) return {};
    const next = state.future[0];
    const newFuture = state.future.slice(1);
    const current = {
      objects: JSON.parse(JSON.stringify(state.objects)),
      keyframes: JSON.parse(JSON.stringify(state.keyframes)),
      visuals: JSON.parse(JSON.stringify(state.visuals)),
    };
    return {
      objects: next.objects,
      keyframes: next.keyframes,
      visuals: next.visuals,
      past: [...state.past, current],
      future: newFuture
    };
  }),

  // Legacy — kept for backwards compat but no longer used for new elements
  uiElements: [],
  addUiElement: () => {},
  updateUiElement: () => {},
  removeUiElement: () => {},

  addObject: (obj) => {
    useStore.getState().pushToHistory();
    set((state) => ({ objects: [...state.objects, obj] }));
  },

  updateObject: (id, data) => set((state) => {
    const updatedObjects = state.objects.map(o => o.id === id ? { ...o, ...data } : o);
    
    // Auto Keyframe logic for separate channels - NOW CONTEXT AWARE
    if (state.autoKeyframe) {
      const obj = updatedObjects.find(o => o.id === id);
      if (obj) {
        const time = state.currentTime;
        const currentKf = state.keyframes[id] || { position: [], rotation: [], scale: [] };
        
        // Helper to add or update value at this exact time
        const addOrUpdate = (kfList, val) => {
          if (kfList.find(k => k.time === time)) {
            return kfList.map(k => k.time === time ? { ...k, value: val } : k);
          }
          return [...kfList, { time, value: val, easing: 'ease-out' }].sort((a,b) => a.time - b.time);
        };

        // Determine channel based on transformMode
        const mode = state.transformMode;
        const channel = mode === 'translate' ? 'position' : (mode === 'rotate' ? 'rotation' : 'scale');

        const newKf = {
          ...currentKf,
          [channel]: addOrUpdate(currentKf[channel] || [], obj[channel]),
        };

        return { 
          objects: updatedObjects,
          keyframes: { ...state.keyframes, [id]: newKf }
        };
      }
    }
    
    return { objects: updatedObjects };
  }),

  removeObject: (id) => {
    useStore.getState().pushToHistory();
    set((state) => ({
      objects: state.objects.filter(o => o.id !== id),
      keyframes: Object.fromEntries(Object.entries(state.keyframes).filter(([k]) => k !== id))
    }));
  },

  setSelectedId: (id) => set({ selectedId: id }),
  setDraggingId: (id) => set({ draggingId: id }),
  setTransformMode: (mode) => set({ transformMode: mode }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setRightSidebarMode: (mode) => set({ rightSidebarMode: mode }),
  setShowExportModal: (show, code = '') => set({ showExportModal: show, exportCode: code }),
  setCurrentTime: (t) => set({ currentTime: t }),
  setIsPlaying: (p) => set({ isPlaying: p }),
  setAutoKeyframe: (val) => set({ autoKeyframe: val }),
  setVisuals: (updates) => {
    // Only push to history if it's a "big" update like color (avoid slider spam if possible)
    // Actually, simple way is just push on any setVisuals for now
    useStore.getState().pushToHistory();
    set((state) => ({ 
      visuals: { ...state.visuals, ...updates } 
    }));
  },

  // Channel-based addKeyframe
  addKeyframe: (time, elementId, channel, value, easing = 'ease-out') => {
    useStore.getState().pushToHistory();
    set((state) => {
      const objKf = state.keyframes[elementId] || { position: [], rotation: [], scale: [] };
      const kfList = objKf[channel] || [];
      
      return {
        keyframes: {
          ...state.keyframes,
          [elementId]: {
            ...objKf,
            [channel]: [...kfList.filter(k => k.time !== time), { time, easing, value }].sort((a, b) => a.time - b.time)
          }
        }
      };
    });
  },

  // Update easing for a specific keyframe in a channel
  updateKeyframeEasing: (elementId, time, channel, easing) => {
    useStore.getState().pushToHistory();
    set((state) => {
      const objKf = state.keyframes[elementId] || { position: [], rotation: [], scale: [] };
      const kfList = objKf[channel] || [];
      
      return {
        keyframes: {
          ...state.keyframes,
          [elementId]: {
            ...objKf,
            [channel]: kfList.map(k => k.time === time ? { ...k, easing } : k)
          }
        }
      };
    });
  },

  removeKeyframe: (elementId, time, channel) => {
    useStore.getState().pushToHistory();
    set((state) => {
      const objKf = state.keyframes[elementId] || { position: [], rotation: [], scale: [] };
      const kfList = objKf[channel] || [];
      
      return {
        keyframes: {
          ...state.keyframes,
          [elementId]: {
            ...objKf,
            [channel]: kfList.filter(k => k.time !== time)
          }
        }
      };
    });
  }
}));
