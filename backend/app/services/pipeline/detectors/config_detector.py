from app.services.pipeline.base_detector import BaseDetector
from app.services.detectors.config_detector import detect_config


class ConfigDetector(BaseDetector):

    def analyze(self, repo_path):
        return detect_config(repo_path)