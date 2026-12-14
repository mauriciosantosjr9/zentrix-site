import { createRoot } from "react-dom/client";
import ArtIsForEveryone from "../sections/art-is-for-everyone/App.jsx";
import "../sections/art-is-for-everyone/style.css";
import Products from "../sections/products/App.jsx";
import "../sections/products/style.css";
import LearnSupport from "../sections/learn-support/App.jsx";
import "../sections/learn-support/style.css";
import EngineeringCareers from "../sections/engineering-careers/App.jsx";
import "../sections/engineering-careers/style.css";
import StoriesInsight from "../sections/stories-insight/App.jsx";
import "../sections/stories-insight/style.css";
import Footer from "../sections/footer/App.jsx";
import "../sections/footer/style.css";

createRoot(document.getElementById("root")).render(
  <>
    <div className="art-is-for-everyone-root"><ArtIsForEveryone /></div>
    <div className="products-root"><Products /></div>
    <div className="learn-support-root"><LearnSupport /></div>
    <div className="engineering-careers-root"><EngineeringCareers /></div>
    <div className="stories-insight-root"><StoriesInsight /></div>
    <div className="footer-root"><Footer /></div>
  </>
);
