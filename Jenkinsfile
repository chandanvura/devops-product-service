pipeline {
    agent any

    environment {
        IMAGE_NAME = 'chandanvura/devops-product-service'
        IMAGE_TAG  = "v${BUILD_NUMBER}"
        KUBECONFIG = 'C:\\ProgramData\\Jenkins\\.jenkins\\.kube\\config'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Cloning product service...'
                checkout scm
            }
        }

        stage('Trivy Image Scan') {
            steps {
                echo 'Scanning image...'
                bat 'C:\\Windows\\System32\\trivy.exe image --exit-code 0 --severity HIGH,CRITICAL --format table chandanvura/devops-product-service:v1 || exit 0'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building product service image...'
                bat 'docker build -t %IMAGE_NAME%:%IMAGE_TAG% .'
            }
        }

        stage('Push to DockerHub') {
            steps {
                echo 'Pushing to DockerHub...'
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    bat 'docker login -u %DOCKER_USER% -p %DOCKER_PASS%'
                    bat 'docker push %IMAGE_NAME%:%IMAGE_TAG%'
                }
            }
        }

        stage('Deploy via Helm') {
            steps {
                echo 'Deploying product service...'
                bat 'helm upgrade --install product-app helm-chart/ --set image.tag=%IMAGE_TAG% --kubeconfig=%KUBECONFIG%'
            }
        }
    }

    post {
        success { echo 'Product Service deployed!' }
        failure { echo 'Product Service pipeline failed!' }
    }
}