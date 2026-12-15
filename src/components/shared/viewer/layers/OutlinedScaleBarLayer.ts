import type { CompositeLayer, Layer } from "@deck.gl/core";
import { LineLayer, TextLayer } from "@deck.gl/layers";
import { ScaleBarLayer } from "@hms-dbmi/viv";

// Viv types ScaleBarLayer's instances as `any`, which can't go in a layer list.
const VivScaleBarLayer = ScaleBarLayer as new (
  ...props: ConstructorParameters<typeof ScaleBarLayer>
) => CompositeLayer & { renderLayers(): Layer[] };

/**
 * Viv's scale bar with a black outline on the bar and a dark box behind the
 * label, so it stays readable on pale slides such as H&E. Viv draws it in a
 * fixed light grey and takes no color props.
 */
export class OutlinedScaleBarLayer extends VivScaleBarLayer {
  static layerName = "OutlinedScaleBarLayer";

  renderLayers() {
    const layers = super.renderLayers() as Layer[];
    const lines = layers.filter((layer) => layer instanceof LineLayer);
    // One layer outlines all of Viv's segments, drawn underneath them.
    const outline = lines[0]?.clone({
      id: `scale-bar-outline-${this.props.id}`,
      data: lines.flatMap((line) => line.props.data),
      getWidth: 5,
      getColor: [0, 0, 0, 255],
    });
    const restyled = layers.map((layer) =>
      layer instanceof TextLayer
        ? layer.clone({
            background: true,
            getBackgroundColor: [0, 0, 0, 160],
            backgroundPadding: [4, 2],
          })
        : layer,
    );
    return [outline, ...restyled];
  }
}
