# Component library

The component catalog in `src/features/components/catalog.js` powers the homepage cards, the components index, detail pages, and sitemap. The component pages use one shared detail layout and preview tabs. A card marked `showUpcoming` announces future work without creating a dead link.

The detail page places its section navigation in the right gutter on wide screens. Preview controls stay beneath the live demo inside the portfolio column. Keep new controls in the same labeled card layout, with current values visible and a Replay action for motion components. On narrower screens the page navigation is hidden and controls wrap into fewer columns.

## Add a component

1. Put the reusable source in `src/components/ui/<slug>/`. Keep each published component self-contained and compatible with React 19 and Tailwind CSS v4.
2. Add an entry to `componentCatalog` with `slug`, `title`, `category`, `poster`, `description`, `sourceDirectory`, `sourceFiles`, `usage`, `notes`, and `props`. Set `featured: true` to show it on the homepage.
3. Build a live preview in `src/features/components/` and register it in the `previews` map in `src/app/components/[slug]/page.jsx`. Use `ComponentPlayground` for the Preview and Code tabs. Keep preview controls local to the preview.
4. If the component is installable, add its `registryItem` to the catalog and its source path to `registry.json`. Run `npm run build:registry` and commit the matching `public/r/` output.
5. Verify the index, detail route, mobile width, reduced motion, the copy button, and a clean shadcn installation.

## Portfolio patterns

The catalog also includes Project Card, Magnetic Dock, Timeline Dropdown, Dither Background, GitHub Stats, Dither Globe, Hover Preview Button, and Rim Button. Each detail page provides a preview, its source files, prop notes, and the install command. New demos belong in `LibraryShowcase.jsx`, with catalog copy in `additional-components.js` and install files in `registry.json`.

The GitHub Stats preview uses sample data. Installed cards and hover buttons accept local image URLs, and GitHub Stats accepts data fetched by the consumer. Dither Globe ships its land data with the component. The dither entries include their upstream license.

Add example images, audio, data, or attribution files to the download manifest in `src/features/components/downloads.js`. Detail pages list those files in Downloads and serve them with stable filenames. Match the paths in the usage example to the downloaded filenames and explain where to place them.

## Pixel Curtain

The same `PixelCurtain.jsx` powers the site entrance and the published registry item. Its props are `contained`, `speed`, `duration`, `pixelSize`, and `trailDuration`. The detail preview uses compact BeUI bubble sliders for the numeric props. Their tick audio follows the portfolio sound setting. Replay remounts the component so every adjustment can be inspected.

`speed` scales the entrance timings. `duration` sets panel travel time in milliseconds before speed is applied. `pixelSize` takes a positive number of pixels and defaults to responsive sizing. `trailDuration` sets the trailing fade time in milliseconds. Invalid numeric values use the defaults. Reduced-motion visitors skip the curtain.

The public install command is `npx shadcn@latest add https://www.shivammer.me/r/pixel-curtain.json`. The registry serves one JSX file and adds no component stylesheet.

## Profile Switcher

The install command is `npx shadcn@latest add https://www.shivammer.me/r/profile-switcher.json`. The registry installs one JSX file and declares its Motion and Lucide dependencies. Pass your own `portraits` and optional `soundSrc`. The portfolio uses `PortfolioProfileSwitcher` to supply its own portraits and share the site sound setting.
