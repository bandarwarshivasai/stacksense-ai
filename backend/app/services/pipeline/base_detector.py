from abc import ABC, abstractmethod


class BaseDetector(ABC):
    """
    Base class for all detectors.
    """

    @abstractmethod
    def analyze(self, repo_path):
        """
        Execute detector analysis.
        """
        pass