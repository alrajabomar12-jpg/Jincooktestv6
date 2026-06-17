import { Routes, Route } from "react-router-dom";
import Home from "./routes/Home";
import Order from "./routes/Order";
import NotFound from "./routes/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/order" element={<Order />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
