import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Dimensions, Keyboard, Platform, ScrollView, View, type View as ViewType } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

const RevealContext = createContext<(node: ViewType | null) => void>(() => undefined);

export function useRevealField(): (node: ViewType | null) => void {
  return useContext(RevealContext);
}

type FormScrollProps = {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export function FormScroll({ children, contentContainerStyle }: FormScrollProps) {
  const scrollRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const keyboardTop = useRef(Dimensions.get('window').height);
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, event => {
      keyboardTop.current = event.endCoordinates.screenY;
      const overlap = Dimensions.get('window').height - event.endCoordinates.screenY;
      setInset(Math.max(0, overlap));
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      keyboardTop.current = Dimensions.get('window').height;
      setInset(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const reveal = useCallback((node: ViewType | null) => {
    const lift = () => {
      node?.measureInWindow((_x, y, _width, height) => {
        const covered = y + height + 24 - keyboardTop.current;
        if (covered > 0) {
          scrollRef.current?.scrollTo({ animated: true, y: scrollY.current + covered });
        }
      });
    };
    setTimeout(lift, 50);
    setTimeout(lift, 320);
  }, []);

  return (
    <RevealContext.Provider value={reveal}>
      <ScrollView
        contentContainerStyle={contentContainerStyle}
        keyboardShouldPersistTaps="handled"
        onScroll={event => {
          scrollY.current = event.nativeEvent.contentOffset.y;
        }}
        ref={scrollRef}
        scrollEventThrottle={16}>
        {children}
        <View style={{ height: inset }} />
      </ScrollView>
    </RevealContext.Provider>
  );
}
