from app.services.pipeline.detectors.config_detector import ConfigDetector


class DetectorRegistry:

    def __init__(self):
        self.detectors = {}

        self.register("config", ConfigDetector())

    def register(self, name, detector):
        self.detectors[name] = detector

    def get(self, name):
        return self.detectors.get(name)

    def get_detectors(self):
        return self.detectors