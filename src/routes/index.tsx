import { createFileRoute } from '@tanstack/react-router'
import { CarouselPage } from '../components/carousel-page'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return <CarouselPage itemCount={5} />
}
