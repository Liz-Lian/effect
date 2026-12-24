import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"

const Message = UiSchema.TaggedEnum({
  Typed: { text: Schema.String },
  Opened: {},
  Closed: {}
})

const items = [{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }]

const Holder = Html.component({
  name: "Holder",
  model: Schema.Struct({ open: Schema.Boolean, text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, text: "" }),
  update: {
    Typed: ($, { text }) => ({ ...$.model, text }),
    Opened: ($) => ({ ...$.model, open: true }),
    Closed: ($) => ({ ...$.model, open: false })
  },
  parts: (p, model) =>
    p.child(Combobox, {
      props: { open: model.open, inputValue: model.text, items, value: null, autoHighlight: true },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        RequestedInputValue: ({ inputValue }) => Message.Typed({ text: inputValue }),
        Picked: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      parts: (combobox) => combobox
    })
})

const Page = Html.component({
  name: "Page",
  model: Schema.Null,
  message: Schema.Never
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Holder(h, {
      view: (combobox) =>
        h.div.children(
          combobox.input(h.input).attr("aria-label", "Fruit"),
          combobox.positioner(h.div).children(
            combobox.popup(h.div).children(
              combobox.list(h.div).children(
                combobox.items.map((item) => combobox.item({ element: h.div, value: item.value }).children(item.label))
              )
            )
          )
        )
    })
})

Effect.runFork(
  Effect.gen(function*() {
    yield* BrowserHost.mountEffect(Page, {}, document.getElementById("root")!)
    document.body.dataset.ready = ""
    return yield* Effect.never
  }).pipe(Effect.scoped)
)
