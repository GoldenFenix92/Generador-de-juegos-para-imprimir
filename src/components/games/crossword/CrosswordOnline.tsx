import type { CrosswordConfig, CrosswordOutput } from "./types";
import { OnlineGrid } from "./Crossword";

interface CrosswordOnlineProps {
  data: CrosswordOutput;
  config: CrosswordConfig;
  onComplete?: () => void;
}

export default function CrosswordOnline({ data, onComplete }: CrosswordOnlineProps) {
  return <OnlineGrid data={data} onComplete={onComplete} />;
}
