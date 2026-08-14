import os
import shutil
import subprocess

CLONE_DIR = "cloned_repos"

# Create clone directory if it doesn't exist
os.makedirs(CLONE_DIR, exist_ok=True)


def clone_repository(repo_url: str):
    """
    Clone a GitHub repository.

    If the repository already exists locally,
    reuse it instead of cloning again.

    If cloning fails, remove any partially
    cloned repository and show the actual
    Git error.
    """

    print("=" * 60)
    print("Repository Clone Started")
    print("=" * 60)

    print("Repository URL :", repo_url)

    # Extract repository name
    repo_name = repo_url.rstrip("/").split("/")[-1]

    destination = os.path.join(CLONE_DIR, repo_name)

    print("Repository Name :", repo_name)
    print("Destination     :", destination)

    # Repository already exists
    if os.path.isdir(destination):

        git_folder = os.path.join(destination, ".git")

        if os.path.exists(git_folder):

            print("Repository already cloned.")
            print("=" * 60)

            return {
                "repository": repo_name,
                "path": destination,
                "message": "Repository already exists"
            }

        # Remove incomplete folder
        print("Incomplete repository detected.")
        print("Removing invalid clone...")

        shutil.rmtree(destination)

    print("Cloning repository...")

    result = subprocess.run(
        [
            "git",
            "clone",
            repo_url,
            destination
        ],
        capture_output=True,
        text=True
    )

    # Clone failed
    if result.returncode != 0:

        if os.path.exists(destination):
            shutil.rmtree(destination)

        print("Clone Failed!")
        print(result.stderr)

        raise Exception(result.stderr.strip())

    print("Clone Successful!")
    print("=" * 60)

    return {
        "repository": repo_name,
        "path": destination,
        "message": "Repository cloned successfully"
    }