import {defineQuery} from 'next-sanity'

/**
 * Links reference a `page` or the `homePage` singleton. We dereference them to
 * a slug string here: a page's slug, or "" for the home page (resolved to "/").
 */
const linkFields = /* groq */ `{
  ...,
  "page": coalesce(page->slug.current, select(page->_type == "homePage" => ""))
}`

const buttonFields = /* groq */ `{
  ...,
  link ${linkFields}
}`

const portableTextFields = /* groq */ `[]{
  ...,
  markDefs[]{
    ...,
    _type == "link" => ${linkFields}
  },
  _type == "ptButtons" => {
    buttons[]${buttonFields}
  }
}`

/** Items in a Two Column row's left or right column. */
const columnItemFields = /* groq */ `{
  ...,
  _type == "columnText" => {content${portableTextFields}},
  _type == "columnImage" => {tagLink ${linkFields}},
  _type == "columnAccordion" => {
    items[]{..., content[]{..., markDefs[]{..., _type == "link" => ${linkFields}}}}
  }
}`

/**
 * What a guitar card needs, shared by the In Stock block. `justIn` is true for
 * the first 14 days after the "Listed on" date.
 */
const guitarCardFields = /* groq */ `{
  _id,
  brand,
  name,
  type,
  price,
  listPrice,
  condition,
  detail,
  leftHanded,
  "slug": slug.current,
  "justIn": dateTime(listedOn + "T00:00:00Z") > dateTime(now()) - 60 * 60 * 24 * 14,
  "image": images[0]{asset, alt, hotspot, crop}
}`

/**
 * One projection shared by the home page and regular pages, so both produce
 * the same block types for the page builder.
 */
const pageBuilderFields = /* groq */ `
  // Disabled blocks stay in the document but never reach the page.
  "pageBuilder": pageBuilder[disabled != true]{
    ...,
    _type == "heroSection" => {
      body${portableTextFields},
      ctas[]${buttonFields}
    },
    // The trail and the default title come from the page itself.
    _type == "pageTitle" => {"pageName": ^.name},
    _type == "visitShop" => {
      "shopInfo": *[_type == "settings"][0].shopInfo
    },
    _type == "cardGrid" => {
      link ${linkFields},
      items[]{..., link ${linkFields}}
    },
    // The block reads the guitars itself: newest first, sold ones left out.
    // "Show" and "how many" are applied on the page, so the grid and its
    // filter counts always agree.
    _type == "inStock" => {
      link ${linkFields},
      "guitars": *[_type == "guitar" && status != "sold" && defined(slug.current)]
        | order(listedOn desc, _createdAt desc) ${guitarCardFields}
    },
    _type == "singleColumn" => {
      content${portableTextFields},
      tagLink ${linkFields}
    },
    _type == "twoColumn" => {
      "left": left[]${columnItemFields},
      "right": right[]${columnItemFields}
    },
    _type == "richTextSection" => {
      content${portableTextFields}
    },
    _type == "mediaText" => {
      content${portableTextFields},
      button${buttonFields}
    },
    _type == "accordionList" => {
      items[]{..., content${portableTextFields}}
    },
    _type == "columnsSection" => {
      columns[]{..., content${portableTextFields}}
    },
    _type == "contactFormSection" => {
      intro${portableTextFields},
      "shopInfo": *[_type == "settings"][0].shopInfo{phone, email}
    },
    _type == "callToAction" => {
      body${portableTextFields},
      button${buttonFields}
    },
  }
`

export const settingsQuery = defineQuery(`*[_type == "settings"][0]{
  ...,
  promoBar{..., link ${linkFields}},
  cookieConsent{..., link ${linkFields}}
}`)

export const navigationQuery = defineQuery(`*[_type == "navigation"][0]{
  items[]{
    _key,
    label,
    link ${linkFields},
    children[]{_key, label, link ${linkFields}}
  },
  ctaButton ${buttonFields}
}`)

export const footerQuery = defineQuery(`*[_type == "footer"][0]{
  blurb,
  columns[]{
    _key,
    title,
    links[]{_key, label, link ${linkFields}}
  },
  social,
  copyright
}`)

export const homePageQuery = defineQuery(`
  *[_type == "homePage"][0]{
    _id,
    _type,
    seo,
    ${pageBuilderFields}
  }
`)

export const getPageQuery = defineQuery(`
  *[_type == 'page' && slug.current == $slug][0]{
    _id,
    _type,
    name,
    slug,
    seo,
    ${pageBuilderFields}
  }
`)

export const sitemapData = defineQuery(`
  *[_type == "page" && defined(slug.current) && seo.noIndex != true] | order(_updatedAt desc) {
    "slug": slug.current,
    _type,
    _updatedAt,
  }
`)

export const pagesSlugs = defineQuery(`
  *[_type == "page" && defined(slug.current)]
  {"slug": slug.current}
`)

/** One guitar's own page. Sold guitars still load, with a "Sold" stamp. */
export const getGuitarQuery = defineQuery(`
  *[_type == "guitar" && slug.current == $slug][0]{
    _id,
    _type,
    brand,
    name,
    type,
    price,
    listPrice,
    condition,
    status,
    detail,
    description,
    leftHanded,
    caseIncluded,
    hasPickup,
    stockNumber,
    "slug": slug.current,
    "images": images[]{_key, asset, alt, hotspot, crop},
    "specs": specs[coalesce(label, "") != "" && coalesce(value, "") != ""]{_key, label, value},
    "shopPhone": *[_type == "settings"][0].shopInfo.phone,
    // The page that holds the In Stock grid, for the "back" link.
    "gridPage": *[_type == "page" && count(pageBuilder[_type == "inStock" && disabled != true]) > 0][0].slug.current
  }
`)

export const guitarSlugs = defineQuery(`
  *[_type == "guitar" && defined(slug.current)]{"slug": slug.current}
`)

export const guitarSitemapData = defineQuery(`
  *[_type == "guitar" && status != "sold" && defined(slug.current)] | order(_updatedAt desc) {
    "slug": slug.current,
    _updatedAt,
  }
`)
