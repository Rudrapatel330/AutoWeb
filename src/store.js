import { create } from 'zustand';

export const useStore = create((set) => ({
  objects: [],
  uiElements: [],
  selectedId: null,
  transformMode: 'translate',
  viewMode: '3d', // '3d' or 'preview'
  showExportModal: false,
  exportCode: '',
  currentTime: 0,
  isPlaying: false,
  autoKeyframe: false,

  // Unified keyframes: works for BOTH 3D objects AND 2D UI elements
  // { elementId: [ { time, easing, ...props } ] }
  // 3D props: position, rotation, scale
  // 2D props: left, top, rotate, opacity, scale2d, width, height
  keyframes: {},

  addUiElement: (el) => set((state) => ({ uiElements: [...state.uiElements, el] })),
  updateUiElement: (id, updates) => set((state) => ({
    uiElements: state.uiElements.map(el => el.id === id ? { ...el, ...updates } : el)
  })),
  removeUiElement: (id) => set((state) => ({
    uiElements: state.uiElements.filter(el => el.id !== id),
    keyframes: Object.fromEntries(Object.entries(state.keyframes).filter(([k]) => k !== id))
  })),

  addObject: (obj) => set((state) => ({ objects: [...state.objects, obj] })),
  updateObject: (id, data) => set((state) => ({
    objects: state.objects.map(o => o.id === id ? { ...o, ...data } : o)
  })),
  removeObject: (id) => set((state) => ({
    objects: state.objects.filter(o => o.id !== id),
    keyframes: Object.fromEntries(Object.entries(state.keyframes).filter(([k]) => k !== id))
  })),

  setSelectedId: (id) => set({ selectedId: id }),
  setTransformMode: (mode) => set({ transformMode: mode }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setShowExportModal: (show, code = '') => set({ showExportModal: show, exportCode: code }),
  setCurrentTime: (t) => set({ currentTime: t }),
  setIsPlaying: (p) => set({ isPlaying: p }),
  setAutoKeyframe: (val) => set({ autoKeyframe: val }),

  // Unified addKeyframe: data can be 3D props OR 2D props
  addKeyframe: (time, elementId, data, easing = 'ease-out') => set((state) => {
    const kf = state.keyframes[elementId] || [];
    return {
      keyframes: {
        ...state.keyframes,
        [elementId]: [...kf.filter(k => k.time !== time), { time, easing, ...data }].sort((a, b) => a.time - b.time)
      }
    };
  }),

  // Update easing for a specific keyframe
  updateKeyframeEasing: (elementId, time, easing) => set((state) => {
    const kf = state.keyframes[elementId] || [];
    return {
      keyframes: {
        ...state.keyframes,
        [elementId]: kf.map(k => k.time === time ? { ...k, easing } : k)
      }
    };
  }),

  removeKeyframe: (elementId, time) => set((state) => {
    const kf = state.keyframes[elementId] || [];
    return {
      keyframes: {
        ...state.keyframes,
        [elementId]: kf.filter(k => k.time !== time)
      }
    };
  })
}));
