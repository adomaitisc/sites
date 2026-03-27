import { createFileRoute } from '@tanstack/react-router'
import { View } from '../components/gallery/view'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return <View itemCount={5} />
}
