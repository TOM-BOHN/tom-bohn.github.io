// Renders every page of a PDF to PNG (white background, 2x scale) with PDFKit.
// macOS only; used by ds-repos.js for knitted R Markdown / slide reports whose
// charts exist only inside the PDF.
//
//   swift scripts/projects/pdf-pages.swift <in.pdf> <out-prefix>
//   → <out-prefix>-p1.png, <out-prefix>-p2.png, …, and <out-prefix>.txt (the text)
import AppKit
import PDFKit

let args = CommandLine.arguments
guard args.count >= 3, let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else {
  FileHandle.standardError.write("usage: pdf-pages.swift <in.pdf> <out-prefix>\n".data(using: .utf8)!)
  exit(1)
}
let prefix = args[2]
let scale: CGFloat = 2

for index in 0..<doc.pageCount {
  guard let page = doc.page(at: index) else { continue }
  let bounds = page.bounds(for: .mediaBox)
  let width = Int(bounds.width * scale)
  let height = Int(bounds.height * scale)
  guard
    let rep = NSBitmapImageRep(
      bitmapDataPlanes: nil, pixelsWide: width, pixelsHigh: height, bitsPerSample: 8, samplesPerPixel: 4,
      hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0),
    let context = NSGraphicsContext(bitmapImageRep: rep)
  else { continue }
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = context
  let cg = context.cgContext
  cg.setFillColor(NSColor.white.cgColor)
  cg.fill(CGRect(x: 0, y: 0, width: width, height: height))
  cg.scaleBy(x: scale, y: scale)
  page.draw(with: .mediaBox, to: cg)
  NSGraphicsContext.restoreGraphicsState()
  if let png = rep.representation(using: .png, properties: [:]) {
    try? png.write(to: URL(fileURLWithPath: "\(prefix)-p\(index + 1).png"))
  }
}
// The report's text, for the capture's brief and digest.
try? (doc.string ?? "").write(toFile: "\(prefix).txt", atomically: true, encoding: .utf8)
print(doc.pageCount)
