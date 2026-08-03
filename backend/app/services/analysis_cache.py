import os

analysis_cache = {}

def _normalize_path(repo_path: str):
    return os.path.abspath(repo_path)

def save_analysis(repo_path: str, analysis: dict):
    analysis_cache[_normalize_path(repo_path)] = analysis

def get_analysis(repo_path: str):
    return analysis_cache.get(_normalize_path(repo_path))

def clear_analysis(repo_path: str):
    analysis_cache.pop(_normalize_path(repo_path), None)