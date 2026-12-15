pipeline {
    agent any

    triggers {
        // Automatically checks GitHub every minute after a git push (zero public webhook setup needed)
        pollSCM('* * * * *')
    }

    environment {
        IMAGE_NAME = 'skillbridge-app'
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
        SONAR_URL  = 'http://host.docker.internal:9000'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install & Lint') {
            steps {
                dir('backend') {
                    bat 'call npm ci && call npm run lint'
                }
                dir('frontend') {
                    bat 'call npm ci && call npm run lint'
                }
            }
        }

        stage('Automated Tests & Frontend Build') {
            steps {
                dir('backend') {
                    bat 'call npm test'
                }
                dir('frontend') {
                    bat 'call npm run build'
                }
            }
        }

        stage('SonarQube Analysis & Quality Gate') {
            steps {
                withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
                    bat '''
                        docker run --rm ^
                          -e SONAR_HOST_URL=%SONAR_URL% ^
                          -e SONAR_TOKEN=%SONAR_TOKEN% ^
                          -v "%cd%:/usr/src" ^
                          sonarsource/sonar-scanner-cli:latest ^
                          -Dsonar.qualitygate.wait=true
                    '''
                }
            }
        }

        stage('Trivy Filesystem Vulnerability Scan') {
            steps {
                bat '''
                    docker run --rm ^
                      -v "%cd%:/workspace" ^
                      aquasec/trivy:latest fs ^
                      --exit-code 1 ^
                      --severity HIGH,CRITICAL ^
                      --ignore-unfixed ^
                      --no-progress /workspace
                '''
            }
        }

        stage('Docker Build') {
            steps {
                bat """
                    docker build -t ${IMAGE_NAME}:${IMAGE_TAG} -t ${IMAGE_NAME}:latest .
                """
            }
        }

        stage('Trivy Container Image Scan') {
            steps {
                bat """
                    docker run --rm ^
                      -v /var/run/docker.sock:/var/run/docker.sock ^
                      aquasec/trivy:latest image ^
                      --exit-code 1 ^
                      --severity HIGH,CRITICAL ^
                      --ignore-unfixed ^
                      --no-progress ${IMAGE_NAME}:${IMAGE_TAG}
                """
            }
        }

        stage('Ansible Local Deployment') {
            steps {
                bat """
                    docker build -t skillbridge-ansible:latest -f ansible/Dockerfile ansible
                    docker run --rm ^
                      --add-host=host.docker.internal:host-gateway ^
                      -v /var/run/docker.sock:/var/run/docker.sock ^
                      -v "%cd%:/workspace" ^
                      skillbridge-ansible:latest ^
                      ansible-playbook -i ansible/inventory.ini ansible/deploy.yml -e image_tag=${IMAGE_TAG} -e health_url=http://host.docker.internal:5000/api/health
                """
            }
        }

        stage('Smoke Test & Metrics Check') {
            steps {
                powershell '''
                    $health = Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get
                    if ($health.status -ne "ok" -or $health.database -ne "connected") {
                        throw "Health check failed: $($health | ConvertTo-Json -Compress)"
                    }
                    $metrics = Invoke-WebRequest -Uri "http://localhost:5000/metrics" -UseBasicParsing
                    if ($metrics.StatusCode -ne 200 -or $metrics.Content -notmatch "skillbridge_http_requests_total") {
                        throw "Prometheus /metrics check failed"
                    }
                    Write-Output "Smoke test passed: SkillBridge API and Prometheus metrics are live."
                '''
            }
        }
    }

    post {
        success {
            echo "Pipeline succeeded: SkillBridge v${env.BUILD_NUMBER} is live at http://localhost:5000"
        }
        failure {
            echo "Pipeline failed at stage check. Review console output for quality, test, or security findings."
        }
    }
}
