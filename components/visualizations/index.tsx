"use client";

import type { ConceptSlug } from "@/lib/concepts";
import VectorPlayground from "./VectorPlayground";
import MatrixMultiplier from "./MatrixMultiplier";
import DotProductVisualizer from "./DotProductVisualizer";
import DerivativeTangent from "./DerivativeTangent";
import DistributionExplorer from "./DistributionExplorer";
import LossLandscape from "./LossLandscape";
import GradientDescentBall from "./GradientDescentBall";
import LinearRegressionFit from "./LinearRegressionFit";
import ClassificationBoundary from "./ClassificationBoundary";
import OverfittingSlider from "./OverfittingSlider";
import NeuralNetActivations from "./NeuralNetActivations";
import BackpropFlow from "./BackpropFlow";

const REGISTRY: Record<ConceptSlug, React.ComponentType> = {
  vectors: VectorPlayground,
  matrices: MatrixMultiplier,
  "dot-product": DotProductVisualizer,
  derivatives: DerivativeTangent,
  "probability-distributions": DistributionExplorer,
  "loss-functions": LossLandscape,
  "gradient-descent": GradientDescentBall,
  "linear-regression": LinearRegressionFit,
  classification: ClassificationBoundary,
  overfitting: OverfittingSlider,
  "neural-networks": NeuralNetActivations,
  backpropagation: BackpropFlow,
};

export function VisualizationFor({ slug }: { slug: ConceptSlug }) {
  const Component = REGISTRY[slug];
  if (!Component) return null;
  return <Component />;
}
