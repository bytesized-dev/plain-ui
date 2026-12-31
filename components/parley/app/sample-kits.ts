import type { FormKit } from "@/lib/form-kit"
import { START_THEME } from "@/lib/form-model"

/* Two brand kits for the made-up pottery studio, with small drawings as logos. */
const FERNHILL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQgAAABQCAMAAADSghvjAAAASFBMVEUUY2cNNDUeaW8daW8SKEDgjF3ZiV0eaW/YiV7YiV4AVYD/gIAAAAAeaW8WNz7YiV4WNz4WNz4UNzwTNkAVNz4UNEAWNz4UNjy1md90AAAAGHRSTlMXEKBhCx9i0aTJBgIA/v79sdBHLXYXjzAMhhQiAAAEKklEQVR4nO2Z65qjIAxApdOLnbUVkcL7v+mKRECRlgqtupvzZ6giH5wJMWpRIT3F2hPYCigCQBEAigBQBIAiABQBpIk4ncuyrsvyfMo0nfVIEnG61sB19yZSRJxrh3O2Ka1DgoiRh92bWC7iVE/Y9+5YLOLPdSri+ifnxL7NYhFeQOw8JBaLOPsidp0lFosofRFlzol9m8UifA91nXNi3wZFALg1ABQB4F0DWF5H+AXV/1lHYIltwIeuAXwMHziZW0e5731RJb+zPJ3Vq7p/4E1dvIji53A4XG4dl67xs4WXvpJpjv4pIkn/t4Uu3a8CmnJ+sLgFFVqBy2V9F/Suab0zsjsqVKOBLo+qekCzmR8sYjXFYSrBuIiccctnYZGXB4cVARGkP8y7FhNGRMFpkoighp44Few+C426+Bl0XgRzhm8GEUNMLBPxXEN0VBDGIUippml2JeKlBsUhLlfQaRA0nxNht0YeEYWXIeeDIsqEJ4J+ToRNlllE/ERpUMRsD0+E+KCIirQEWskioraF2R6/kXN21s4/KcKSKqJ4Q8MtJlF4Ilg2EYESSZMo4k0PESY8EZbuniIoFcwrBrsf3WXmkPrPs64nFWQ0aCdCCjWChOFs91QR8ekh2kRYhBzKP53noQRSyY70bVMf0opBq5HuoA851Jh9idbeh+7JIhZ4eGliLIJzc6K/6VNdAqpMTyQHEQ+9iG4FUJEZY/eGuIOaw3qXSJFJxCIPr0yMREg7HX3PP8KMpT0kCKxbHYIgYQ/CneAZBmXyyNwoaPOIWOihMxEtgtnpmEgQ5rxehy4+qSvCGUg47T4ZcGeVeUQs9vC8nhiJ4GY6tgjkZq1mk3cP2MQT4dbPjgjidMkiIsHD7fZkczgb2Z2OXj4zCyRWRAsdJiKkc71bR+gux1wi3r5vjnhSbUeKkGYd0IPIiQj3rCuiySoi8vEiSDhNwMsAfYunZjo6wQvO4W0Bm4rQfF3EO3X1LME0EUiWk0DZioikBKEJbY7A7bMxEaFpNyEiLUFoQptjJKKgdHR4/Ni0uojUBKEJhESgxLaZYUMikhNEz+UtEWKDIjIkiJ75fBkQoW+aYksiciQIzezmCIggM5NbWUSejaGYzZehx3C9N7h7aF0RuTaGYi4kQiKOeqa0L7S4WF3Eb0YPfkgIal4lNFSMb5bEram6WUqoMe/UfAobvlepV1CMmvbwpYsy8w5CtckwgGDmSsqJe/iJiJwB4YVEcR8xnUg7qFArMm+oTAjYL5jqn+y0hdPPadvvak1lh2rbu9M9KCJfpuyJ/ShqkIwzSV73+xwgIl+m1Kz+pfxt9IwzB8SCkFgdLSJ3QITKyw3Ti8geEDsMiV5E9oDYYUjsL6t9CBQBoAgARQAoAkARAIoAUASAIgAUAaAIAEUAKAJAEQCKAFAE8Bf5tP1UxVUcpwAAAABJRU5ErkJggg=="
const HANDS = "data:image/png;base64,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"

const STUDIO: FormKit = {
  id: "kit-studio",
  name: "Fernhill Studio",
  colours: ["#1f6a70", "#17383f", "#d98a5f", "#eef4f4"],
  updatedAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
  theme: {
    ...START_THEME, font: "figtree", page: "#eef4f4", ink: "#17383f", answer: "#1f6a70", button: "#1f6a70", corners: "round",
    logo: { src: FERNHILL, alt: "Fernhill" },
  },
}

const LITTLE: FormKit = {
  id: "kit-little",
  name: "Little Hands",
  colours: ["#7c2f4a", "#f2b33d", "#fff4ea"],
  updatedAt: new Date(Date.now() - 20 * 86_400_000).toISOString(),
  theme: {
    ...START_THEME, font: "bricolage", page: "#fff4ea", ink: "#5a1f3a", answer: "#a3371a", button: "#7c2f4a", corners: "round", align: "center", picture: "/samples/parley/dusk.webp",
    logo: { src: HANDS, alt: "Little Hands" },
  },
}

const sampleKits = [STUDIO, LITTLE]

export { sampleKits, STUDIO }
