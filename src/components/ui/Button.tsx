import { Pressable, Text } from "react-native";

export function Button({
  title,
  onPress,
}: {
  title: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="bg-primary rounded-xl py-4 items-center"
    >
      <Text className="text-text font-semibold text-[16px]">{title}</Text>
    </Pressable>
  );
}
