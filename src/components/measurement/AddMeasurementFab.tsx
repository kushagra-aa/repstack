import { Plus } from "lucide-react-native";
import { Pressable } from "react-native";

export default function AddMeasurementFab({ onPress }: { onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Add measurement" onPress={onPress}
    style={{ position: "absolute", bottom: 96, right: 24, backgroundColor: "#7E22CE", padding: 16, borderRadius: 32 }}>
    <Plus color="white" size={24} />
  </Pressable>;
}
