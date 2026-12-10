import Nav from '../components/Nav'
import Footer from '../components/Footer'
import Hero from '../sections/Hero'
import About from '../sections/About'
import Machinery from '../sections/Machinery'
import Products from '../sections/Products'
import Hospitality from '../sections/Hospitality'
import Why from '../sections/Why'
import Presence from '../sections/Presence'
import Contact from '../sections/Contact'
import { useSmoothScroll } from '../motion'

export default function Home() {
  useSmoothScroll()
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Machinery />
        <Products />
        <Hospitality />
        <Why />
        <Presence />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
