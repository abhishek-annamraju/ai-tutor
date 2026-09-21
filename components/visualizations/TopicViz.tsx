"use client";

import DistanceSimilarity from "./DistanceSimilarity";
import LinAlgTransform from "./LinAlgTransform";
import ProbBayes from "./ProbBayes";
import InfoEntropy from "./InfoEntropy";
import CalcTangent from "./CalcTangent";
import Optimizer from "./Optimizer";
import DataPrep from "./DataPrep";
import FeatureEng from "./FeatureEng";
import Evaluation from "./Evaluation";
import Regression from "./Regression";
import Trees from "./Trees";
import KNN from "./KNN";
import SVM from "./SVM";
import Cluster from "./Cluster";
import Timeseries from "./Timeseries";
import Network from "./Network";
import Activation from "./Activation";
import Conv from "./Conv";
import Pooling from "./Pooling";
import Tokenize from "./Tokenize";
import NLPStats from "./NLPStats";
import LLMSampling from "./LLMSampling";
import DataPipeline from "./DataPipeline";
import RAGRetrieval from "./RAGRetrieval";
import DocProc from "./DocProc";
import AgentLoop from "./AgentLoop";
import ReasoningPaths from "./ReasoningPaths";
import ModelRouting from "./ModelRouting";
import PromptLab from "./PromptLab";
import DriftRetrain from "./DriftRetrain";
import DataValidation from "./DataValidation";
import Roofline from "./Roofline";
import CudaThreads from "./CudaThreads";
import JointEmbedding from "./JointEmbedding";
import CLIPMatrix from "./CLIPMatrix";
import ScalingLaws from "./ScalingLaws";
import SparseFeatures from "./SparseFeatures";

export type TopicVizKind =
  | "distance"
  | "linalg"
  | "probability"
  | "infotheory"
  | "calculus"
  | "optimization"
  | "dataprep"
  | "feature"
  | "evaluation"
  | "regression"
  | "trees"
  | "knn"
  | "svm"
  | "cluster"
  | "timeseries"
  | "network"
  | "activation"
  | "conv"
  | "pooling"
  | "tokenize"
  | "nlp"
  | "llm"
  | "datapipeline"
  | "rag"
  | "docproc"
  | "agentloop"
  | "reasoning"
  | "llmops"
  | "promptmgmt"
  | "mlops"
  | "dataeng"
  | "roofline"
  | "cuda"
  | "multimodal"
  | "contrastive"
  | "scaling"
  | "interpret";

/** Mounts the right subdomain visualization for an expansion topic, foregrounding `focus`. */
export function TopicViz({ kind, focus }: { kind: TopicVizKind; focus: string }) {
  switch (kind) {
    case "distance":
      return <DistanceSimilarity metric={focus as "euclidean" | "manhattan" | "cosine" | "mahalanobis" | "all"} />;
    case "linalg":
      return <LinAlgTransform focus={focus} />;
    case "probability":
      return <ProbBayes focus={focus} />;
    case "infotheory":
      return <InfoEntropy focus={focus} />;
    case "calculus":
      return <CalcTangent focus={focus} />;
    case "optimization":
      return <Optimizer focus={focus} />;
    case "dataprep":
      return <DataPrep focus={focus} />;
    case "feature":
      return <FeatureEng focus={focus} />;
    case "evaluation":
      return <Evaluation focus={focus} />;
    case "regression":
      return <Regression focus={focus} />;
    case "trees":
      return <Trees focus={focus} />;
    case "knn":
      return <KNN focus={focus} />;
    case "svm":
      return <SVM focus={focus} />;
    case "cluster":
      return <Cluster focus={focus} />;
    case "timeseries":
      return <Timeseries focus={focus} />;
    case "network":
      return <Network focus={focus} />;
    case "activation":
      return <Activation focus={focus} />;
    case "conv":
      return <Conv focus={focus} />;
    case "pooling":
      return <Pooling focus={focus} />;
    case "tokenize":
      return <Tokenize focus={focus} />;
    case "nlp":
      return <NLPStats focus={focus} />;
    case "llm":
      return <LLMSampling focus={focus} />;
    case "datapipeline":
      return <DataPipeline focus={focus} />;
    case "rag":
      return <RAGRetrieval focus={focus} />;
    case "docproc":
      return <DocProc focus={focus} />;
    case "agentloop":
      return <AgentLoop focus={focus} />;
    case "reasoning":
      return <ReasoningPaths focus={focus} />;
    case "llmops":
      return <ModelRouting focus={focus} />;
    case "promptmgmt":
      return <PromptLab focus={focus} />;
    case "mlops":
      return <DriftRetrain focus={focus} />;
    case "dataeng":
      return <DataValidation focus={focus} />;
    case "roofline":
      return <Roofline focus={focus} />;
    case "cuda":
      return <CudaThreads focus={focus} />;
    case "multimodal":
      return <JointEmbedding focus={focus} />;
    case "contrastive":
      return <CLIPMatrix focus={focus} />;
    case "scaling":
      return <ScalingLaws focus={focus} />;
    case "interpret":
      return <SparseFeatures focus={focus} />;
    default:
      return null;
  }
}
