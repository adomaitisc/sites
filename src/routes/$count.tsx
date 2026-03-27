import { createFileRoute } from '@tanstack/react-router'
import { SandboxGallery } from '../components/sandbox-gallery'

export const Route = createFileRoute('/$count')({
  component: CountRoute,
})

function CountRoute() {
  const { count } = Route.useParams()
  const parsedCount = Number.parseInt(count, 10)
  const itemCount =
    Number.isFinite(parsedCount) && parsedCount > 0 ? parsedCount : 1

  return <SandboxGallery itemCount={itemCount} />
}
