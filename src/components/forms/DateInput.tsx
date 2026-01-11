import DateTimePicker from "@react-native-community/datetimepicker";
import { ReactNode, useState } from "react";

import { Button } from "../ui/Button";

export function DateInput({
  value,
  onChange,
  trigger,
}: {
  value: Date;
  onChange: (date: Date) => void;
  trigger?: (onPress: () => void) => ReactNode;
}) {
  const [show, setShow] = useState(false);

  return (
    <>
      {trigger ? (
        trigger(() => setShow((s) => !s))
      ) : (
        <Button title="Select Date" onPress={() => setShow((s) => !s)} />
      )}
      {show && (
        <DateTimePicker
          value={value}
          mode="date"
          display="default"
          onChange={(_, date) => {
            setShow(false);
            if (date) onChange(date);
          }}
          //   collapsable
          accentColor="#5AD589"
          onBlur={() => setShow(false)}
        />
      )}
    </>
  );
}
