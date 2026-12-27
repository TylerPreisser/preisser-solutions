import "@/styles/demo-stage/farmbooks.css";
import { DemoStage } from "../DemoStage";
import { stages } from "@/data/demos/farmbooks";
import { TheRead } from "./TheRead";
import { TheBooks } from "./TheBooks";
import { WhatGoesWrong } from "./WhatGoesWrong";
import { TheYear } from "./TheYear";

export function FarmBooksStages() {
  const [showcase] = stages;
  return (
    <DemoStage
      stage={showcase}
      slots={{
        read: <TheRead />,
        books: <TheBooks />,
        caught: <WhatGoesWrong />,
        year: <TheYear />,
      }}
    />
  );
}
