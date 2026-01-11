import { MeasurementForm } from "@/components/forms/MeasurementForm";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";

export default function MeasurementsScreen() {
  const handleMeasurementSubmit = (d: unknown) => {};

  return (
    <Screen>
      <Card>
        <MeasurementForm onSubmit={handleMeasurementSubmit} />
      </Card>
    </Screen>
  );
}
