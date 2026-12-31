import { Pressable, Text } from "react-native";

export function Button({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={{ opacity: disabled ? 0.5 : 1 }}
      className="bg-primary rounded-md py-3 items-center"
    >
      <Text className="text-text font-semibold text-[16px]">{title}</Text>
    </Pressable>
  );
}
