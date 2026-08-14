import { analyzeRepository } from "@/api/repository";

export async function analyzeRepo(url: string) {
  return await analyzeRepository(url);
}