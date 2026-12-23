// swift tools/cutout.swift <in.png> <out.png> : lifts what lies on the paper off it (macOS does the finding); a soft shadow is added by tools/fruit.py
import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments, im = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!, h = VNImageRequestHandler(ciImage: im), r = VNGenerateForegroundInstanceMaskRequest()
try h.perform([r]); guard let o = r.results?.first else { print("nothing found"); exit(1) }
let m = CIImage(cvPixelBuffer: try o.generateScaledMaskForImage(forInstances: o.allInstances, from: h))
try CIContext().writePNGRepresentation(of: m, to: URL(fileURLWithPath: a[2]), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
print(a[1], o.allInstances.count)
