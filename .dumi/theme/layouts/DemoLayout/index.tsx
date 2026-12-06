import { useLocation, useOutlet } from "dumi"
import { DemoFrame } from "../../../../demos/demo-frame"
import "./index.css"

const fullPageDemos = ["theme-demo", "design-tokens", "admin-demo"]

/**
 * Demo routes /~demos/:id only render the example. Add the theme card here
 * so the standalone demo and the previewer iframe stay fully styled.
 */
export default function DemoLayout() {
  const outlet = useOutlet()
  const { pathname } = useLocation()
  const skip = fullPageDemos.some((name) => pathname.includes(name))

  if (skip) return <>{outlet}</>

  return (
    <div className="demo-route">
      <DemoFrame name={pathname}>{outlet}</DemoFrame>
    </div>
  )
}
