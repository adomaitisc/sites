import { createFileRoute } from '@tanstack/react-router'
import { SandboxGallery } from '../components/sandbox-gallery'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return <SandboxGallery itemCount={5} />
}
