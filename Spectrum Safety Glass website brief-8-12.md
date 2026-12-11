|Priority|Feature|Requirement|
|---|---|---|
|Not in this|Customer order tracking|A login showing order status, once the|
|build||factory software can supply it.|



# Design direction 

The site should look like a premium architectural supplier, not a local glass shop: large photographs of finished buildings, generous white space, and very little decoration. 

- **Photography leads.** Full-width images of glass architecture carry the home page and every product page. Close-ups of edges, fittings and aluminium corners show build quality. 

- **Colours come from the Spectrum logo.** Use the existing logo artwork unchanged, with white, dark neutrals and at most one accent colour drawn from it. 

- **Clean sans-serif type** , with large headings and short paragraphs. 

- **Glass shown honestly.** Reflections, transparency and edge colour are what buyers judge, so avoid heavy filters and computer-generated glass. 

- **Mobile first.** Most visitors will arrive on a phone from WhatsApp, Google or Instagram. Design the phone layout first and the desktop second. 

- **Sourced photographs are chosen with care.** They follow the rules in the content section and are never presented as the company's own projects. 

Brand assets: the client supplies the Spectrum Safety Glass logo files. The aluminium section uses the Matrix Aluminium name. Its logo is still being finalised, so the logo is kept as a setting that can be swapped in one place. 

# Animations and motion 

Motion on this site should feel like glass: smooth, light and precise. Each animation below either explains the product or guides the eye to the next action; none is decoration. 

|Where|Animation|Trigger|Timing|
|---|---|---|---|
|Home hero|A muted, looping|Page load|Loop of 10 to 15 seconds.|
||licensed video of glass||Text over 0.6 seconds,|
||being processed or light<br>crossing a glazed facade,<br>with a still photo shown||lines 0.1 seconds apart.|
||first. Headline and|||
||buttons rise and fade in.|||



8 / 15 

|Where|Animation|Trigger|Timing|
|---|---|---|---|
|Home hero|A single band of light<br>sweeps across the<br>headline, like a reflection<br>passing over glass.|Once, after the<br>text appears|1.2 seconds|
|All sections|Each block rises about 24<br>pixels and fades in as it<br>enters the screen. Cards<br>in a row follow one<br>another.|Scroll into view,<br>once|0.5 seconds, cards 0.08<br>seconds apart|
|Product family<br>cards|The photo enlarges<br>slightly and a soft sheen<br>crosses the card. On a<br>phone, the same on tap.|Hover or tap|0.3 seconds|
|Why Spectrum<br>figures|Numbers count up from<br>zero to their value.|Scroll into view,<br>once|1.2 seconds|
|How glass is<br>made|A line draws itself along<br>the six steps, and each<br>step's icon and label<br>appear as the line<br>reaches it.|Scroll position|Tied to scroll|
|Insulating glass<br>page|Exploded build-up: the<br>unit separates into outer<br>pane, spacer and gas gap,<br>and inner pane, with a<br>label on each, then closes<br>again.|Scroll position|Tied to scroll|
|Laminated glass<br>page|The same exploded build-<br>up: glass, interlayer,<br>glass.|Scroll position|Tied to scroll|
|Toughened<br>glass page|A before-and-after slider<br>comparing how ordinary<br>and toughened glass<br>break, or a short slow-<br>motion clip.|Drag, or play on<br>tap|User controlled|



9 / 15 

|Where|Animation|Trigger|Timing|
|---|---|---|---|
|Aluminium<br>systems pages|A line drawing of a<br>window or door frame<br>draws itself, then the<br>sash slides or swings<br>open and closes.|Scroll into view,<br>once|1.5 seconds|
|Projects gallery|When a filter is chosen,<br>cards fade and re-<br>arrange smoothly. A<br>photo expands to full<br>screen from its own<br>position.|Tap|0.3 seconds|
|Menu|The product panel fades<br>and drops in. The phone<br>menu slides in from the<br>side.|Tap or hover|0.2 seconds|
|Service area<br>map|Pins for the two plants<br>drop in, then the service<br>region fades in around<br>them.|Scroll into view,<br>once|1 second|
|Quotation form|The step slides sideways<br>to the next. A tick draws<br>itself on success.|Tap|0.3 seconds|
|WhatsApp<br>button|One gentle pulse to draw<br>attention, then still.|Five seconds<br>after load, once|0.8 seconds|



## Rules for all motion: 

- Animate position and opacity only, so it stays smooth on a mid-range Android phone. Everything eases out; nothing bounces or spins. 

- Each animation plays once. Scrolling back up does not replay it. 

- Visitors whose phone or computer is set to reduce motion see the content appear with no movement. 

- The hero video is under 3 MB, has no sound, and is replaced by a still image on slow connections. 

- No animation may delay a visitor from reading or tapping. Text is readable before any effect finishes. 

Not wanted: 

10 / 15 

A loading screen or intro animation before the site appears. 

- Scrolling that is taken over or slowed by the page. 

Custom mouse pointers, floating particles, or tilting 3D cards. 

Carousels that change by themselves faster than every six seconds. 

Background music or any sound that plays without being asked. 

The developer should show the hero, the scroll reveal and one exploded build-up as a working sample before building the rest. 

A working sample of the home page shows nine of these animations in place: Spectrum <u>Safety Glass website preview. It uses placeholder visuals and text, and is a guide to layout</u> and motion, not a finished design. 

# Content and imagery 

The developer finds or creates every photograph, video, icon, diagram and animation on the site, and writes all the page copy. The client supplies no creative material, only the logo and a short fact sheet. 

|Item|Who|Requirement|
|---|---|---|
|Photographs and video|Developer|Source high-quality images of glass architecture,<br>glass processing and product details. Every item<br>must carry a licence for commercial web use that<br>covers the client.|
|Diagrams and<br>animations|Developer|Draw the glass build-ups, process icons and<br>window and door drawings, and build every<br>animation in this brief.|
|Page copy|Developer|Write all text in plain English from this brief and<br>the fact sheet. The client approves it before<br>launch.|
|Product pages|Developer|Draft each page and specification table from the<br>fact sheet and general product knowledge.|
|Image register|Developer|Hand over a list of every image and video with its<br>source and licence.|
|Logo files|Client|Spectrum Safety Glass and Matrix Aluminium<br>logos.|



11 / 15 

|Item|Who|Requirement|
|---|---|---|
|Fact sheet|Client|Phone, WhatsApp, email, both plant addresses, the<br>product list with thickness ranges and maximum<br>sizes, machinery, and certifications held.|



Rules for sourced material: 

- **Nothing is passed off as Spectrum's own work.** A sourced photo of a building is used to show what a product looks like, never captioned or implied as a Spectrum project. **No invented facts.** The developer does not make up capacities, sizes, standards, certifications, client names, testimonials or project counts. A fact that is not on the fact sheet is asked for or left out. 

- **No other company's branding** is visible in any image, and no image is taken from a competitor's or manufacturer's website. 

- **Computer-generated images** are acceptable for abstract backgrounds and detail shots only, must look real, and are marked in the image register. 

- **One consistent look.** All photographs are chosen and colour-graded to match, so the site does not look assembled from different sources. 

- **The projects gallery launches as an applications gallery** of representative images, grouped by use. Real project pages replace them as the client provides projects. 

The price in the proposal includes image licences, copywriting and animation. 

# Technical requirements 

The site must load quickly on a mid-range Android phone over a mobile connection, because that is how most Northeast customers will see it. 

- **Speed.** The home page and product pages should become usable within about 2.5 seconds on a 4G connection. Images are compressed, sized for the device and loaded as the visitor scrolls. 

- **Search.** One page per product and per city served, with clean addresses, page titles and descriptions the client can edit. Business details marked up so Google can show address, phone and opening hours. Google Business Profiles set up or claimed for both plants. 

- **Content system.** A widely supported system with a simple editing screen. The developer names it in the proposal and explains the choice. No system that only the developer can maintain. 

- **Forms.** Spam protection, a confirmation message to the customer, and delivery to both email and a stored list. File uploads limited to drawings and photos. 

12 / 15 

