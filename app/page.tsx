import Room from "@/components/room";
import Backdrop from "@/components/backdrop";
import BootScreen from "@/components/boot-screen";
import Player from "@/components/player";
import {
  AboutPanel,
  ExperiencePanel,
  Footer,
  FriendsColumn,
  ProfileHero,
  ProjectsPanel,
  ScrapsPanel,
  Sidebar,
  Topbar,
} from "@/components/profile";
import { Screensaver } from "@/components/toys";
import { FxLayer } from "@/components/widgets";

export default function Home() {
  return (
    <Room>
      <div id="profile-window">
        <a className="skip-link" href="#main-content">
          Pular para o conteúdo
        </a>
        <Backdrop />
        <Topbar />
        <main id="main-content" className="page">
          <ProfileHero />
          <div className="columns">
            <Sidebar />
            <div className="maincol">
              <AboutPanel />
              <ProjectsPanel />
              <ExperiencePanel />
              <ScrapsPanel />
            </div>
            <FriendsColumn />
          </div>
        </main>
        <Footer />
        <Player />
        <FxLayer />
        <Screensaver />
      </div>
      <BootScreen />
    </Room>
  );
}
