import {defineField, defineType} from 'sanity'
import {BasketIcon} from '@sanity/icons/Basket'

/**
 * In Stock: the grid of guitars that are on the wall right now, with an
 * optional heading above it. It reads the Guitar documents itself, so editors
 * never place guitars by hand: add a guitar and it shows up, mark it sold and
 * it leaves.
 *
 * The whole section lives in this one block. Design options are tucked into a
 * collapsed section.
 */
export const inStock = defineType({
  name: 'inStock',
  title: 'In Stock',
  type: 'object',
  icon: BasketIcon,
  description: 'The guitars on the wall right now, picked up automatically from your Guitar list.',
  fieldsets: [
    {name: 'heading', title: 'Section heading (optional)', options: {collapsible: true, collapsed: false}},
    {name: 'design', title: 'Design', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    // Heading
    defineField({
      name: 'eyebrow',
      title: 'Small label above the title',
      type: 'string',
      fieldset: 'heading',
      placeholder: 'On the wall right now',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      fieldset: 'heading',
      placeholder: 'In stock',
    }),
    defineField({
      name: 'intro',
      title: 'Short intro',
      type: 'text',
      rows: 2,
      description: 'Shown beside the title on wide screens.',
      fieldset: 'heading',
    }),

    // What to show
    defineField({
      name: 'show',
      title: 'Show',
      type: 'string',
      description: 'Lets a page show just one kind of guitar.',
      initialValue: 'all',
      options: {
        list: [
          {title: 'All guitars', value: 'all'},
          {title: 'Electric only', value: 'electric'},
          {title: 'Acoustic only', value: 'acoustic'},
          {title: 'Bass only', value: 'bass'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      description: '“One row” shows just the newest few, for the Home page.',
      initialValue: 'grid',
      options: {
        list: [
          {title: 'Grid with every guitar', value: 'grid'},
          {title: 'One row of the newest', value: 'row'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'count',
      title: 'How many in the row',
      type: 'number',
      initialValue: 4,
      validation: (Rule) => Rule.integer().min(3).max(8),
      hidden: ({parent}) => parent?.layout !== 'row',
    }),
    defineField({
      name: 'filters',
      title: 'Filter buttons',
      type: 'string',
      description:
        'The Electric / Acoustic / Bass buttons, “Used only” and “Left-handed” switches and the sort. Automatic shows them once there are 12 or more guitars. A row never has them.',
      initialValue: 'auto',
      options: {
        list: [
          {title: 'Automatic', value: 'auto'},
          {title: 'Always', value: 'always'},
          {title: 'Never', value: 'never'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      hidden: ({parent}) => parent?.layout === 'row',
    }),
    defineField({
      name: 'linkLabel',
      title: '“See everything” link text',
      type: 'string',
      description: 'Shown under a row, e.g. “See everything in stock”.',
      hidden: ({parent}) => parent?.layout !== 'row',
    }),
    defineField({
      name: 'link',
      title: '“See everything” link goes to',
      type: 'link',
      hidden: ({parent}) => parent?.layout !== 'row',
    }),

    // Design
    defineField({
      name: 'background',
      title: 'Background',
      type: 'string',
      fieldset: 'design',
      initialValue: 'ink',
      options: {
        list: [
          {title: 'Black', value: 'ink'},
          {title: 'Cabinet (dark panel)', value: 'cab'},
          {title: 'Bone', value: 'bone'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'spacing',
      title: 'Spacing',
      type: 'string',
      fieldset: 'design',
      initialValue: 'normal',
      options: {
        list: [
          {title: 'Normal', value: 'normal'},
          {title: 'Compact', value: 'compact'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'divider',
      title: 'Line above',
      type: 'boolean',
      fieldset: 'design',
      initialValue: false,
    }),
  ],
  preview: {
    select: {title: 'title', eyebrow: 'eyebrow', show: 'show', layout: 'layout'},
    prepare({title, eyebrow, show, layout}) {
      const what = show && show !== 'all' ? `${show} only` : 'all guitars'
      const how = layout === 'row' ? 'one row' : 'grid'
      return {
        title: title || eyebrow || 'In Stock',
        subtitle: `In Stock · ${what} · ${how}`,
      }
    },
  },
})
