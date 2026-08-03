import os

def scan_repository(repo_path: str):
    total_files = 0
    total_folders = 0
    file_extensions = {}

    for root, dirs, files in os.walk(repo_path):
        total_folders += len(dirs)

        for file in files:
            total_files += 1

            extension = os.path.splitext(file)[1]

            if extension:
                file_extensions[extension] = (
                    file_extensions.get(extension, 0) + 1
                )

    return {
        "total_files": total_files,
        "total_folders": total_folders,
        "file_types": file_extensions
    }