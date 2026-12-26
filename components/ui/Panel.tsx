import type { ReactNode } from "react";

type Props = {
  side: "l" | "r";
  animate: "1" | "3";
  title: string;
  icon: ReactNode;
  children: ReactNode;
};

export function Panel({ side, animate, title, icon, children }: Props) {
  return (
    <aside className={`box box-${side} glass`} data-animate={animate}>
      <div className="box-header">
        <div className="box-icon">{icon}</div>
        <div className="box-title">{title}</div>
      </div>
      {children}
    </aside>
  );
}
