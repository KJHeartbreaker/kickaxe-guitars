import {defineArrayMember, defineField, defineType} from 'sanity'
import {BasketIcon} from '@sanity/icons/Basket'

/**
 * One instrument in the shop, for the "What's on the wall" grid and its own
 * page on the site. One document type for electrics, acoustics and basses:
 * "Type" sorts them into the filter chips, and the pickup question only
 * shows for acoustics.
 *
 * Fields are written for Jay and Lorna: plain labels, short help, and the
 * housekeeping (date, web address) tucked under "More options".
 */

/** Spec labels pre-filled on a new guitar, so nobody has to invent them. */
const SPEC_LABELS = ['Body', 'Neck', 'Fretboard', 'Scale', 'Pickups', 'Finish', 'Made in']

export const guitar = defineType({
  name: 'guitar',
  title: 'Guitar',
  type: 'document',
  icon: BasketIcon,
  fieldsets: [{name: 'more', title: 'More options', options: {collapsible: true, collapsed: true}}],
  fields: [
    defineField({
      name: 'brand',
      title: 'Brand',
      type: 'string',
      placeholder: 'Godin',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'name',
      title: 'Model',
      type: 'string',
      description: 'The model name, without the brand. This is the big headline.',
      placeholder: '5th Avenue Kingpin',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'type',
      title: 'Type',
      type: 'string',
      description: 'Sorts it into the Electric, Acoustic and Bass buttons on the site.',
      options: {
        list: [
          {title: 'Electric', value: 'electric'},
          {title: 'Acoustic', value: 'acoustic'},
          {title: 'Bass', value: 'bass'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
      description: 'Canadian dollars, before GST. Whole dollars, no $ sign.',
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: 'listPrice',
      title: 'Regular price (only if it’s on sale)',
      type: 'number',
      description:
        'The “List” price from the hang tag. Leave empty unless the price above is a sale price. It shows crossed out next to the price.',
      validation: (Rule) =>
        Rule.integer()
          .min(0)
          .custom((listPrice, context) => {
            const price = (context.document as {price?: number} | undefined)?.price
            return typeof listPrice === 'number' && typeof price === 'number' && listPrice <= price
              ? 'The regular price should be higher than the price above. Leave it empty if this isn’t a sale.'
              : true
          })
          .warning(),
    }),
    defineField({
      name: 'condition',
      title: 'New or used',
      type: 'string',
      initialValue: 'new',
      options: {
        list: [
          {title: 'New', value: 'new'},
          {title: 'Used', value: 'used'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      description: 'Choose “Sold” when it goes. It leaves the grid straight away.',
      initialValue: 'forSale',
      options: {
        list: [
          {title: 'For sale', value: 'forSale'},
          {title: 'Sold', value: 'sold'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'images',
      title: 'Photos',
      type: 'array',
      description:
        'Up to 12. The first one is the cover. Portrait photos work best, all taken against the same wall: front first, then the back, the headstock and any details.',
      of: [defineArrayMember({type: 'figure'})],
      validation: (Rule) => Rule.required().min(1).max(12),
    }),
    defineField({
      name: 'detail',
      title: 'One-line detail',
      type: 'string',
      description: 'About 60 characters, shown under the model on the card.',
      placeholder: 'Cognac burst · P-90 · Made in Canada',
      validation: (Rule) =>
        Rule.required().max(80).warning('Keep it short so it fits on one line of the card.'),
    }),
    defineField({
      name: 'description',
      title: 'From the shop',
      type: 'text',
      rows: 5,
      description: 'A few sentences in the shop’s own voice. Plain text.',
    }),
    defineField({
      name: 'specs',
      title: 'Specs',
      type: 'array',
      description: 'Leave a row empty if it doesn’t apply. Empty rows are left out of the page.',
      initialValue: SPEC_LABELS.map((label) => ({_type: 'spec', _key: label.toLowerCase().replace(/\W+/g, '-'), label})),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'spec',
          title: 'Spec',
          fields: [
            defineField({name: 'label', title: 'Label', type: 'string', placeholder: 'Body'}),
            defineField({name: 'value', title: 'Value', type: 'string', placeholder: 'Laminated maple'}),
          ],
          preview: {
            select: {title: 'label', subtitle: 'value'},
            prepare: ({title, subtitle}) => ({title: title || 'Spec', subtitle: subtitle || 'Empty'}),
          },
        }),
      ],
    }),
    defineField({
      name: 'leftHanded',
      title: 'Left-handed',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'caseIncluded',
      title: 'Case included',
      type: 'boolean',
      description: 'Switch on if a case or gig bag comes with it.',
      initialValue: false,
    }),
    defineField({
      name: 'hasPickup',
      title: 'Has a pickup',
      type: 'boolean',
      description: 'Switch on for an acoustic-electric, one you can plug in.',
      initialValue: false,
      hidden: ({document}) => document?.type !== 'acoustic',
    }),
    defineField({
      name: 'stockNumber',
      title: 'Stock number',
      type: 'string',
      description: 'The shop’s own number. Shown on the page so a phone call can quote it.',
      placeholder: 'KX-0142',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'listedOn',
      title: 'Listed on',
      type: 'date',
      description: 'Newest guitars come first. A guitar is tagged “Just in” for its first 14 days.',
      fieldset: 'more',
      initialValue: () => new Date().toISOString().slice(0, 10),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      description: 'Made from the brand and model. You rarely need to change it.',
      fieldset: 'more',
      options: {
        source: (doc) => [doc.brand, doc.name].filter(Boolean).join(' '),
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
  ],
  orderings: [
    {
      title: 'Newest first',
      name: 'newest',
      by: [
        {field: 'listedOn', direction: 'desc'},
        {field: '_createdAt', direction: 'desc'},
      ],
    },
    {title: 'Brand', name: 'brand', by: [{field: 'brand', direction: 'asc'}]},
  ],
  preview: {
    select: {
      brand: 'brand',
      name: 'name',
      price: 'price',
      status: 'status',
      type: 'type',
      stock: 'stockNumber',
      media: 'images.0',
    },
    prepare({brand, name, price, status, type, stock, media}) {
      const money = typeof price === 'number' ? `$${price.toLocaleString('en-CA')}` : 'No price'
      const kind = typeof type === 'string' ? type.charAt(0).toUpperCase() + type.slice(1) : ''
      return {
        title: [brand, name].filter(Boolean).join(' · ') || 'New guitar',
        subtitle: [status === 'sold' ? 'SOLD' : money, kind, stock].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
