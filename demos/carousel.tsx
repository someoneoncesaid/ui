import { Carousel } from "@oncesaid/ui"

const slides = [1, 2, 3, 4, 5]

export default function Demo() {
  return <Carousel label="Featured" items={slides} interval={5000} />
}
