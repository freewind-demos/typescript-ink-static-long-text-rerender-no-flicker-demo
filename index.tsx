import { Box, Static, Text, render, useApp, useInput } from "ink";
import { type FC, useEffect, useState } from "react";

// 每行重复的基础句子
const baseSentence =
  "Ink 会在整棵组件树变化时重绘终端。观察长文本每秒只多一个字时，屏幕会不会闪。";

// 首屏历史区行数
const initialHistoryLineCount = 100;

// 活跃行加几个字后归档到 Static
const appendsBeforeCommit = 3;

// 每秒追加的单个字符
const growChar = "字";

// 定时器间隔（毫秒）
const tickIntervalMs = 1000;

type HistoryItem = {
  id: string;
  line: string;
};

const buildLineText = (lineIndex: number): string => {
  return `[line ${String(lineIndex + 1).padStart(3, "0")}] ${baseSentence}`;
};

const buildInitialHistoryItems = (lineCount: number): HistoryItem[] => {
  return Array.from({ length: lineCount }, (_, lineIndex) => ({
    id: `history-${lineIndex}`,
    line: buildLineText(lineIndex),
  }));
};

const App: FC = () => {
  const [historyItems, setHistoryItems] = useState(() =>
    buildInitialHistoryItems(initialHistoryLineCount),
  );
  const [activeLine, setActiveLine] = useState(() =>
    buildLineText(initialHistoryLineCount),
  );
  const [appendCount, setAppendCount] = useState(0);
  const { exit } = useApp();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLine((currentActiveLine) => {
        const nextActiveLine = `${currentActiveLine}${growChar}`;

        setAppendCount((currentAppendCount) => {
          const nextAppendCount = currentAppendCount + 1;

          if (nextAppendCount >= appendsBeforeCommit) {
            setHistoryItems((currentHistoryItems) => {
              const nextHistoryIndex = currentHistoryItems.length;

              setActiveLine(buildLineText(nextHistoryIndex + 1));

              return [
                ...currentHistoryItems,
                {
                  id: `history-${nextHistoryIndex}`,
                  line: nextActiveLine,
                },
              ];
            });

            return 0;
          }

          return nextAppendCount;
        });

        return nextActiveLine;
      });
    }, tickIntervalMs);

    return () => {
      clearInterval(timer);
    };
  }, []);

  useInput((input) => {
    if (input === "q") {
      exit();
    }
  });

  return (
    <Box flexDirection="column">
      <Text bold>Ink Static 逐行归档 demo</Text>
      <Text dimColor>
        历史 {historyItems.length} 行 | 活跃行每 {tickIntervalMs / 1000}s +1「
        {growChar}」| 满 {appendsBeforeCommit} 次 → Static | q 退出
      </Text>
      <Static items={historyItems}>
        {(item) => <Text key={item.id}>{item.line}</Text>}
      </Static>
      <Box flexDirection="column" marginTop={1}>
        <Text dimColor>
          ── 活跃行 ({appendCount}/{appendsBeforeCommit}) ──
        </Text>
        <Text>{activeLine}</Text>
      </Box>
    </Box>
  );
};

render(<App />, { incrementalRendering: true });
