import { Text as RNText } from "react-native";

import cn from "@/utils/cn";

export function Text({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const classes = cn("text-text text-[16px]", className);
  return <RNText className={classes}>{children}</RNText>;
}
