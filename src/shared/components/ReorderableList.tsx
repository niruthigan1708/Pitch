import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Animated,
  PanResponder,
  ScrollView,
  StyleSheet,
  View,
  type GestureResponderHandlers,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  dropIndex,
  previewIndex,
  shiftFor,
  type RowLayout,
} from '../utils/reorder';

/** Given to each row so it can make a drag handle. */
export interface DragHandle {
  /** Spread onto the handle view. */
  handlers: GestureResponderHandlers;
  /** True while this row is being dragged. */
  active: boolean;
}

interface ReorderableListProps<T extends { id: string }> {
  items: readonly T[];
  /** `position` is the row's place in the list, updated live while dragging. */
  renderItem: (item: T, position: number, handle: DragHandle) => ReactElement;
  /** Called once, on drop, when a row ends up somewhere new. */
  onMove: (id: string, toIndex: number) => void;
  header?: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Space between rows, in pixels. */
  gap: number;
}

interface DragState {
  id: string;
  from: number;
  to: number;
  /** Finger movement since the drag began. */
  dy: number;
  /** Finger position on screen, for auto-scroll. */
  pageY: number;
  /** Scroll offset when the drag began. */
  startScroll: number;
}

/** How close to the top or bottom edge, in pixels, auto-scroll starts. */
const EDGE = 110;
/** Fastest auto-scroll, in pixels per frame. */
const MAX_SPEED = 16;
const SHIFT_MS = 150;

/**
 * A vertical list whose rows can be dragged into a new order by a handle.
 * Built on PanResponder and Animated, so it needs no extra native modules.
 * Holding a row near the top or bottom edge scrolls the list, so a row can
 * travel the whole list in one drag.
 */
export function ReorderableList<T extends { id: string }>({
  items,
  renderItem,
  onMove,
  header,
  contentContainerStyle,
  gap,
}: ReorderableListProps<T>) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const layouts = useRef(new Map<string, RowLayout>());
  const offsets = useRef(new Map<string, Animated.Value>());
  const scroll = useRef({
    y: 0,
    contentHeight: 0,
    viewportHeight: 0,
    viewportTop: 0,
  });
  const drag = useRef<DragState | null>(null);
  const frame = useRef<number | null>(null);
  const resetAfterMove = useRef(false);
  const latest = useRef({ items, onMove, gap });
  const [preview, setPreview] = useState<{
    id: string;
    from: number;
    to: number;
  } | null>(null);

  useLayoutEffect(() => {
    latest.current = { items, onMove, gap };
  });

  const offsetFor = useCallback((id: string) => {
    let value = offsets.current.get(id);
    if (!value) {
      value = new Animated.Value(0);
      offsets.current.set(id, value);
    }
    return value;
  }, []);

  // After a drop the store reorders the rows; clear the drag offsets in the
  // same frame so nothing jumps.
  useLayoutEffect(() => {
    if (resetAfterMove.current) {
      resetAfterMove.current = false;
      offsets.current.forEach(value => value.setValue(0));
    }
  }, [items]);

  const update = useCallback(() => {
    const current = drag.current;
    if (!current) {
      return;
    }
    const list = latest.current.items;
    const offset = current.dy + scroll.current.y - current.startScroll;
    offsetFor(current.id).setValue(offset);

    const rows = list.map(
      item => layouts.current.get(item.id) ?? { y: 0, height: 0 },
    );
    const to = dropIndex(rows, current.from, offset);
    if (to === current.to) {
      return;
    }
    current.to = to;
    setPreview({ id: current.id, from: current.from, to });
    const step = rows[current.from].height + latest.current.gap;
    list.forEach((item, index) => {
      if (index === current.from) {
        return;
      }
      Animated.timing(offsetFor(item.id), {
        toValue: shiftFor(index, current.from, to, step),
        duration: SHIFT_MS,
        useNativeDriver: true,
      }).start();
    });
  }, [offsetFor]);

  const tick = useCallback(() => {
    const current = drag.current;
    if (!current) {
      frame.current = null;
      return;
    }
    const s = scroll.current;
    const top = s.viewportTop;
    const bottom = s.viewportTop + s.viewportHeight;
    let speed = 0;
    if (current.pageY > 0 && current.pageY < top + EDGE) {
      speed = -MAX_SPEED * Math.min(1, (top + EDGE - current.pageY) / EDGE);
    } else if (current.pageY > bottom - EDGE) {
      speed = MAX_SPEED * Math.min(1, (current.pageY - (bottom - EDGE)) / EDGE);
    }
    if (speed !== 0) {
      const max = Math.max(0, s.contentHeight - s.viewportHeight);
      const next = Math.min(max, Math.max(0, s.y + speed));
      if (next !== s.y) {
        s.y = next;
        scrollRef.current?.scrollTo({ y: next, animated: false });
        update();
      }
    }
    frame.current = requestAnimationFrame(tick);
  }, [update]);

  const [scrollEnabled, setScrollEnabled] = useState(true);

  const api = useRef({
    start: (_id: string) => {},
    move: (_dy: number, _pageY: number) => {},
    end: () => {},
  });

  useLayoutEffect(() => {
    api.current = {
      start: id => {
        const from = latest.current.items.findIndex(item => item.id === id);
        if (from < 0 || drag.current) {
          return;
        }
        drag.current = {
          id,
          from,
          to: from,
          dy: 0,
          pageY: 0,
          startScroll: scroll.current.y,
        };
        setPreview({ id, from, to: from });
        setScrollEnabled(false);
        frame.current = requestAnimationFrame(tick);
      },
      move: (dy, pageY) => {
        if (!drag.current) {
          return;
        }
        drag.current.dy = dy;
        drag.current.pageY = pageY;
        update();
      },
      end: () => {
        const current = drag.current;
        drag.current = null;
        if (frame.current !== null) {
          cancelAnimationFrame(frame.current);
          frame.current = null;
        }
        setScrollEnabled(true);
        setPreview(null);
        if (!current) {
          return;
        }
        if (current.to !== current.from) {
          resetAfterMove.current = true;
          latest.current.onMove(current.id, current.to);
        } else {
          latest.current.items.forEach(item =>
            Animated.spring(offsetFor(item.id), {
              toValue: 0,
              useNativeDriver: true,
            }).start(),
          );
        }
      },
    };
  });

  useEffect(
    () => () => {
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current);
      }
    },
    [],
  );

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scroll.current.y = event.nativeEvent.contentOffset.y;
    },
    [],
  );

  const onViewportLayout = useCallback(() => {
    scrollRef.current?.measureInWindow((_x, y, _width, height) => {
      scroll.current.viewportTop = y;
      scroll.current.viewportHeight = height;
    });
  }, []);

  return (
    <ScrollView
      ref={scrollRef}
      scrollEnabled={scrollEnabled}
      onScroll={onScroll}
      scrollEventThrottle={16}
      onLayout={onViewportLayout}
      onContentSizeChange={(_w, height) => {
        scroll.current.contentHeight = height;
      }}
      contentContainerStyle={contentContainerStyle}
    >
      {header}
      <View style={{ gap }}>
        {items.map((item, index) => (
          <ReorderRow
            key={item.id}
            id={item.id}
            offset={offsetFor(item.id)}
            active={preview?.id === item.id}
            api={api}
            onLayout={layout => layouts.current.set(item.id, layout)}
            render={handle =>
              renderItem(
                item,
                preview ? previewIndex(index, preview.from, preview.to) : index,
                handle,
              )
            }
          />
        ))}
      </View>
    </ScrollView>
  );
}

interface ReorderRowProps {
  id: string;
  offset: Animated.Value;
  active: boolean;
  api: React.RefObject<{
    start: (id: string) => void;
    move: (dy: number, pageY: number) => void;
    end: () => void;
  }>;
  onLayout: (layout: RowLayout) => void;
  render: (handle: DragHandle) => ReactElement;
}

function ReorderRow({
  id,
  offset,
  active,
  api,
  onLayout,
  render,
}: ReorderRowProps) {
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
        onPanResponderGrant: () => api.current.start(id),
        onPanResponderMove: (_event, gesture) =>
          api.current.move(gesture.dy, gesture.moveY),
        onPanResponderRelease: () => api.current.end(),
        onPanResponderTerminate: () => api.current.end(),
      }),
    [api, id],
  );

  return (
    <Animated.View
      onLayout={(event: LayoutChangeEvent) => {
        const { y, height } = event.nativeEvent.layout;
        onLayout({ y, height });
      }}
      style={[
        active ? styles.active : null,
        { transform: [{ translateY: offset }, { scale: active ? 1.02 : 1 }] },
      ]}
    >
      {render({ handlers: responder.panHandlers, active })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  active: { zIndex: 10, elevation: 12, opacity: 0.95 },
});
