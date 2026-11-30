"use client";

// 本机练习记录的真实读数：账户页显示的数字来自 localStorage，
// 不登录、不上传，与练习票用的是同一份存储。

import { useEffect, useState } from "react";
import { loadRecords } from "@/lib/local-records";
import type { UiStrings } from "@/lib/ui-strings";

export default function AccountLocal({ ui }: { ui: UiStrings }) {
  const [state, setState] = useState<{ count: number; last: string; time: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const recs = loadRecords();
    if (recs.length > 0) {
      setState({ count: recs.length, last: recs[0].text, time: recs[0].time });
    }
    setReady(true);
  }, []);

  return (
    <div className="data-rows account-local" data-account-local>
      <div className="data-row">
        <span className="data-label">{ui.accountLocalTitle}</span>
        <span className="data-value">
          {ready ? (
            state ? (
              <>
                {state.count} {ui.recordsUnit}
              </>
            ) : (
              ui.accountLocalEmpty
            )
          ) : (
            ui.loading
          )}
        </span>
      </div>
      {state ? (
        <div className="data-row">
          <span className="data-label">{ui.sceneWord}</span>
          <span className="data-value french-inline">{state.last}</span>
        </div>
      ) : null}
    </div>
  );
}
