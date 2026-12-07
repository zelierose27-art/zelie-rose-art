/**
 * ARTWORK CATALOG
 * --------------------------------------------------------------------------
 * Your 4 original paintings — 5×7" matte prints ($14 each), 5 currently in stock.
 * Update `editionRemaining` whenever you sell prints or restock a new batch
 * (set `editionRemaining: 0` to show Sold Out + restock waitlist).
 *
 * Keep `api/create-checkout-session.js` prices in sync if you change prices.
 */

window.GALLERY_CONFIG = {
  studioName: "Zelie Rose",
  currency: "USD",
  freeShippingThreshold: 40,
  flatShippingRate: 5,
  checkoutEndpoint: "/api/create-checkout-session"
};

window.ART_PRINTS = [
  {
    id: "golden-bridge",
    title: "The Bridge",
    year: "2024",
    collection: "2024 Painting",
    image: "assets/prints/golden-bridge.jpg",
    editionTotal: 5,
    editionRemaining: 5,
    paper: "Smooth Matte Photo Paper",
    medium: "5×7\" Matte Art Print (from Original Painting)",
    description:
      "The Bridge reminisces on Zelie's youth growing up on the Westbank in New Orleans and the drive to and from the city. The large, exaggerated sun represents her struggle with the intense Southern heat—how New Orleans summers interact with her symptoms, causing hallucinations and faintness every time she steps outside.",
    sizes: [
      { id: "5x7", label: '5 × 7" Matte', dimensions: "12.7 × 17.8 cm (Landscape)", price: 14 }
    ],
    song: {
      title: "The Bridge",
      artist: "Jesse Artz",
      soundcloudUrl: "https://soundcloud.com/user-336548211-559101953/the-bridge",
      externalUrl: "https://soundcloud.com/user-336548211-559101953/the-bridge",
      note: "Original accompanying track by Jesse Artz, written to immerse you in the story and atmosphere of The Bridge."
    }
  },
  {
    id: "poolside-fire",
    title: "An Afternoon at the Pool",
    year: "2024",
    collection: "2024 Painting",
    image: "assets/prints/poolside-fire.jpg",
    editionTotal: 5,
    editionRemaining: 5,
    paper: "Smooth Matte Photo Paper",
    medium: "5×7\" Matte Art Print (from Original Painting)",
    description:
      "An Afternoon at the Pool revisits a recurring scene from Zelie's youth—a neighborhood pool where she found peace during a deeply formative time in her diagnosis. While the fire in the trees represents the chaos in her mind, the pool stands as the sanctuary where she could find calm through it.",
    sizes: [
      { id: "5x7", label: '5 × 7" Matte', dimensions: "12.7 × 17.8 cm (Landscape)", price: 14 }
    ],
    song: {
      title: "An Afternoon At The Pool",
      artist: "Jesse Artz",
      soundcloudUrl: "https://soundcloud.com/user-336548211-559101953/an-afternoon-at-the-pool",
      externalUrl: "https://soundcloud.com/user-336548211-559101953/an-afternoon-at-the-pool",
      note: "Original accompanying track by Jesse Artz, telling the story behind An Afternoon at the Pool."
    }
  },
  {
    id: "blue-swing",
    title: "I Can't See",
    year: "2024",
    collection: "2024 Painting",
    image: "assets/prints/blue-swing.jpg",
    editionTotal: 5,
    editionRemaining: 5,
    paper: "Smooth Matte Photo Paper",
    medium: "5×7\" Matte Art Print (from Original Painting)",
    description:
      "I Can't See reflects on the period right before Zelie gave up smoking weed—spending late nights at the park with friends out of habit, even as it triggered intense internal panic and anxiety. The painting captures how it amplified her hallucinations, from vivid swirling colors across the sky to voices and presences calling out from the trees.",
    sizes: [
      { id: "5x7", label: '5 × 7" Matte', dimensions: "12.7 × 17.8 cm (Landscape)", price: 14 }
    ],
    song: {
      title: "I Can't See",
      artist: "Jesse Artz",
      soundcloudUrl: "https://soundcloud.com/user-336548211-559101953/i-cant-see",
      externalUrl: "https://soundcloud.com/user-336548211-559101953/i-cant-see",
      note: "Original accompanying track by Jesse Artz, created to deepen the viewing experience of I Can't See."
    }
  },
  {
    id: "floating-cubes",
    title: "They Are Here",
    year: "2024",
    collection: "2024 Painting",
    image: "assets/prints/floating-cubes.jpg",
    editionTotal: 5,
    editionRemaining: 5,
    paper: "Smooth Matte Photo Paper",
    medium: "5×7\" Matte Art Print (from Original Painting)",
    description:
      "Painted in 2024, They Are Here explores delusions of aliens arriving at home—rendered with unexpected peace and whimsy to evoke a quiet sense of unknowing and suspense. Printed on smooth matte photo paper.",
    sizes: [
      { id: "5x7", label: '5 × 7" Matte', dimensions: "12.7 × 17.8 cm (Landscape)", price: 14 }
    ],
    song: {
      title: "They Are Here",
      artist: "Jesse Artz",
      soundcloudUrl: "https://soundcloud.com/user-336548211-559101953/they-are-here",
      externalUrl: "https://soundcloud.com/user-336548211-559101953/they-are-here",
      note: "Original accompanying track by Jesse Artz, paired with They Are Here to bring the story and suspense to life."
    }
  }
];
