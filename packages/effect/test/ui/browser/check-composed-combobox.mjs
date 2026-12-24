import { run } from "./run.mts"
await run("composed-combobox", '<div id="root"></div>', async (page, expect) => {
  const field = page.getByRole("combobox", { name: "Fruit" })
  for (const [initial, replacement] of [["a1", " b1 "], ["a", "xyz"]]) {
    await field.click()
    await field.press("ControlOrMeta+a")
    await field.pressSequentially(initial)
    if (initial === "a") await field.press("ArrowDown")
    await field.press("ControlOrMeta+a")
    let expected = ""
    for (const char of replacement) {
      await field.pressSequentially(char)
      await page.waitForTimeout(80)
      expected += char
      const detail = await field.evaluate((el) => [el.value, el.selectionStart, el.selectionEnd])
      expect(
        detail[0] === expected && detail[1] === expected.length && detail[2] === expected.length,
        "typed characters and caret",
        { expected, detail }
      )
    }
  }
})
