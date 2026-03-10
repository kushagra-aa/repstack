import { Plus } from "lucide-react-native";
import { Pressable } from "react-native";

export default function AddMeasurementFab({
  onPress,
}: {
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="absolute bottom-24 right-6 bg-[#9F67E9] p-4 rounded-full shadow-lg"
    >
      <Plus color="white" size={24} />
    </Pressable>
  );
}
