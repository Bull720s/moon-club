import { BrowserRouter, Route, Routes } from "react-router-dom";
import Landing from "./Landing";
import Train from "./Train";
import Auth from "./Auth";
import Guide from "./Guide";
import Features from "./Features";
import Coach from "./Coach";
import { PayPage, FormPage, PublicLib } from "./Pages";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<Train />} />
        <Route path="/coach/*" element={<Coach />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/funcionalidades" element={<Features />} />
        <Route path="/empezar" element={<Guide />} />
        <Route path="/pay" element={<PayPage />} />
        <Route path="/b/:slug" element={<PublicLib />} />
        <Route path="/form" element={<FormPage />} />
      </Routes>
    </BrowserRouter>
  );
}
