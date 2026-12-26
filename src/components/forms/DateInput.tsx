import { useState, type ReactNode } from "react";
import { Pressable, Text } from "react-native";

import { DateTimeModal } from "@/components/overlays/DateTimeModal";

export function DateInput({ value, onChange, trigger }: {
  value: Date; onChange: (date: Date) => void; trigger?: (onPress: () => void) => ReactNode;
}) {
  const [show, setShow] = useState(false);
  const open = () => setShow(true);
  return <>{trigger ? trigger(open) : <Pressable onPress={open}><Text>Select date</Text></Pressable>}
    {show && <DateTimeModal value={value} mode="date" onCancel={() => setShow(false)}
      onConfirm={(date) => { setShow(false); onChange(date); }} />}</>;
}
