import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import React, { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { Text } from "react-native";
import { ReduceMotion } from "react-native-reanimated";

import { useThemeColors } from "@/theme/ThemeProvider";
import { useReducedMotion } from "@/features/settings/components/MotionPreferencesProvider";

export type DrawerRef = {
  open: () => void;
  close: () => void;
};

type Props = {
  title?: string;
  children: React.ReactNode;
};

const Drawer = forwardRef<DrawerRef, Props>(({ title, children }, ref) => {
  const reducedMotion = useReducedMotion();
  const { colors, color } = useThemeColors();
  const sheetRef = useRef<BottomSheet>(null);

  const snapPoints = useMemo(() => ["40%", "55%", "77%"], []);

  useImperativeHandle(ref, () => ({
    open() {
      sheetRef.current?.expand();
    },
    close() {
      sheetRef.current?.close();
    },
  }));

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      overrideReduceMotion={reducedMotion ? ReduceMotion.Always : ReduceMotion.System}
      enablePanDownToClose
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          pressBehavior="close"
        />
      )}
      backgroundStyle={{
        backgroundColor: color("#222224"),
      }}
      handleIndicatorStyle={{
        backgroundColor: "#888",
      }}
    >
      <BottomSheetView style={{ padding: 20 }}>
        {title && (
          <Text
            style={{
              color: colors.text,
              fontSize: 18,
              fontWeight: "600",
              marginBottom: 16,
            }}
          >
            {title}
          </Text>
        )}

        {children}
      </BottomSheetView>
    </BottomSheet>
  );
});

export default Drawer;
