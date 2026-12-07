import { HashRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { AboutPage } from "./pages/AboutPage";
import { ForJudgesPage } from "./pages/ForJudgesPage";
import { FrontPage } from "./pages/FrontPage";
import { HowItWorksPage } from "./pages/HowItWorksPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ToolBriefPage } from "./pages/ToolBriefPage";
import { ToolEvidencePage } from "./pages/ToolEvidencePage";
import { ToolPastePage } from "./pages/ToolPastePage";
import { ToolQuestionsPage } from "./pages/ToolQuestionsPage";
import { ToolReviewPage } from "./pages/ToolReviewPage";
import { TrustPage } from "./pages/TrustPage";
import { DraftProvider } from "./store/draftStore";

export default function App() {
  return (
    <DraftProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<FrontPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/for-judges" element={<ForJudgesPage />} />
            <Route path="/trust" element={<TrustPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/tool/paste" element={<ToolPastePage />} />
            <Route path="/tool/review" element={<ToolReviewPage />} />
            <Route path="/tool/brief" element={<ToolBriefPage />} />
            <Route path="/tool/questions" element={<ToolQuestionsPage />} />
            <Route path="/tool/evidence" element={<ToolEvidencePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </DraftProvider>
  );
}
